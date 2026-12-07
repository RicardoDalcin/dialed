// Reads a coffee bag's labels on the phone, with nothing sent anywhere:
// 1. Vision recognizes the printed text on each photo.
// 2. Apple's on-device Foundation Model picks the bag's fields out of that text,
//    as a typed struct (guided generation), not free text to parse.
// Step 2 needs iOS 26 and an Apple Intelligence iPhone. Without it, the text from
// step 1 still comes back so the screen can say why nothing was filled in.
import ExpoModulesCore
import UIKit
import Vision

#if canImport(FoundationModels)
import FoundationModels
#endif

public class BagReaderModule: Module {
  public func definition() -> ModuleDefinition {
    Name("BagReader")

    /// "available", or why the on-device model can't be used here.
    Function("modelStatus") { () -> String in
      return BagReaderModule.modelStatus()
    }

    /// Photos (file URIs from the camera) in, the label's text and fields out.
    AsyncFunction("readLabels") { (uris: [String]) async throws -> [String: Any] in
      let started = Date()
      var pages: [String] = []
      for (i, uri) in uris.enumerated() {
        let lines = try BagReaderModule.recognizeText(uri: uri)
        pages.append("Photo \(i + 1):\n" + lines.joined(separator: "\n"))
      }
      let text = pages.joined(separator: "\n\n")
      let ocrMs = Int(Date().timeIntervalSince(started) * 1000)

      var result: [String: Any] = [
        "text": text,
        "ocrMs": ocrMs,
        "modelStatus": BagReaderModule.modelStatus(),
      ]

      #if canImport(FoundationModels)
      if #available(iOS 26.0, *), result["modelStatus"] as? String == "available" {
        let modelStarted = Date()
        do {
          result["fields"] = try await BagReaderModule.extract(from: text)
        } catch {
          result["modelError"] = String(describing: error)
        }
        result["modelMs"] = Int(Date().timeIntervalSince(modelStarted) * 1000)
      }
      #endif

      return result
    }
  }

  // MARK: - Model availability

  static func modelStatus() -> String {
    #if canImport(FoundationModels)
    if #available(iOS 26.0, *) {
      switch SystemLanguageModel.default.availability {
      case .available:
        return "available"
      case .unavailable(let reason):
        return String(describing: reason)
      @unknown default:
        return "unknown"
      }
    }
    return "needsIOS26"
    #else
    return "notBuiltWithFoundationModels"
    #endif
  }

  // MARK: - Step 1: text from a photo

  /// The text Vision finds in a photo, top to bottom.
  static func recognizeText(uri: String) throws -> [String] {
    let url = URL(string: uri).flatMap { $0.isFileURL ? $0 : nil } ?? URL(fileURLWithPath: uri)
    guard let image = UIImage(contentsOfFile: url.path), let cg = image.cgImage else {
      throw Exception(name: "PhotoUnreadable", description: "Couldn't open the photo at \(uri)")
    }

    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .accurate
    request.usesLanguageCorrection = true
    request.automaticallyDetectsLanguage = true

    // The camera saves portrait photos sideways with an orientation flag; pass it on.
    let handler = VNImageRequestHandler(cgImage: cg, orientation: cgOrientation(image.imageOrientation))
    try handler.perform([request])

    let observations = request.results ?? []
    // Vision's y runs bottom to top: sort so the top of the label comes first.
    return observations
      .sorted { a, b in
        if abs(a.boundingBox.midY - b.boundingBox.midY) > 0.01 { return a.boundingBox.midY > b.boundingBox.midY }
        return a.boundingBox.minX < b.boundingBox.minX
      }
      .compactMap { $0.topCandidates(1).first?.string }
  }

  static func cgOrientation(_ o: UIImage.Orientation) -> CGImagePropertyOrientation {
    switch o {
    case .up: return .up
    case .down: return .down
    case .left: return .left
    case .right: return .right
    case .upMirrored: return .upMirrored
    case .downMirrored: return .downMirrored
    case .leftMirrored: return .leftMirrored
    case .rightMirrored: return .rightMirrored
    @unknown default: return .up
    }
  }

  // MARK: - Step 2: fields from the text

  #if canImport(FoundationModels)
  @available(iOS 26.0, *)
  static func extract(from text: String) async throws -> [String: Any] {
    let today = ISO8601DateFormatter.string(from: Date(), timeZone: .current, formatOptions: [.withFullDate])
    let session = LanguageModelSession(instructions: """
      You read the text printed on a bag of specialty coffee beans and fill in its details.
      The text comes from photos of the bag, so it can be out of order, split across lines, \
      or have small recognition mistakes. Fix obvious misspellings of words you recognize.
      Only use what the text says. Leave a field empty when the text doesn't say it. \
      Never invent a value. Today is \(today).
      """)

    // Long labels: keep the prompt well inside the model's context window.
    let clipped = String(text.prefix(6000))
    let response = try await session.respond(
      to: "Here is the text from the bag:\n\n\(clipped)",
      generating: BagLabel.self
    )
    return response.content.asDictionary
  }
  #endif
}

#if canImport(FoundationModels)
@available(iOS 26.0, *)
@Generable(description: "The details printed on a bag of coffee beans")
struct BagLabel {
  @Guide(description: "The company that roasted the coffee, e.g. 'Sey Coffee' or 'Friedhats'. Usually the biggest logo or brand name.")
  var roaster: String?

  @Guide(description: "The name of this coffee as the roaster calls it: usually a farm, washing station, producer or blend name, e.g. 'Karogoto AA' or 'Finca La Esperanza'. Not the roaster's name.")
  var name: String?

  @Guide(description: "Where it was grown, as 'Region, Country', e.g. 'Nyeri, Kenya'. Just the country if no region is given.")
  var origin: String?

  @Guide(description: "The person, farm or cooperative that produced it, if named separately from the coffee's name.")
  var producer: String?

  @Guide(description: "The coffee varieties or cultivars, e.g. 'SL28', 'Pink Bourbon', 'Gesha'.")
  var varieties: [String]?

  @Guide(description: "How it was processed, e.g. 'Washed', 'Natural', 'Honey', 'Anaerobic natural'.")
  var process: String?

  @Guide(description: "The growing altitude as printed, e.g. '1,750 m' or '1800-2000 masl'.")
  var altitude: String?

  @Guide(description: "The roast date as YYYY-MM-DD, when the bag prints one. Not a best-before or expiry date.")
  var roastDate: String?

  @Guide(description: "The roast date exactly as printed, before converting it.")
  var roastDatePrinted: String?

  @Guide(description: "The net weight in grams, e.g. 250 for '250g' or 340 for '12 oz'.")
  var weightGrams: Int?

  @Guide(description: "Tasting or flavour notes, each short, e.g. 'Blackcurrant', 'Cane sugar'.")
  var tastingNotes: [String]?
}

@available(iOS 26.0, *)
extension BagLabel {
  /// Only the fields the model filled in, for the JS side.
  var asDictionary: [String: Any] {
    var d: [String: Any] = [:]
    func put(_ key: String, _ value: String?) {
      if let v = value?.trimmingCharacters(in: .whitespacesAndNewlines), !v.isEmpty { d[key] = v }
    }
    func put(_ key: String, _ value: [String]?) {
      let v = (value ?? []).map { $0.trimmingCharacters(in: .whitespacesAndNewlines) }.filter { !$0.isEmpty }
      if !v.isEmpty { d[key] = v }
    }
    put("roaster", roaster)
    put("name", name)
    put("origin", origin)
    put("producer", producer)
    put("varieties", varieties)
    put("process", process)
    put("altitude", altitude)
    put("roastDate", roastDate)
    put("roastDatePrinted", roastDatePrinted)
    put("tastingNotes", tastingNotes)
    if let w = weightGrams, w > 0 { d["weightGrams"] = w }
    return d
  }
}
#endif
