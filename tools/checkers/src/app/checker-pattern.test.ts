import { describe, expect, it } from "vitest";

import { parsePatternDocument } from "../patterns-engine";
import {
  backgroundSection,
  checkerSection,
  distortionSection,
  TARGETS,
} from "./checker-controls";
import { readCheckerDocument } from "./checker-pattern";

const defaults: Record<string, unknown> = Object.fromEntries(
  [backgroundSection, checkerSection, distortionSection].flatMap((section) =>
    Object.values(section.controls).map((control) => [control.target, control.defaultValue]),
  ),
);
const size = { height: 1080, width: 1080 };

describe("tool values → pattern spec", () => {
  it("exports a document that agents' parser accepts unchanged", () => {
    const doc = readCheckerDocument(defaults, size);
    const parsed = parsePatternDocument(JSON.parse(JSON.stringify(doc)));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.value).toEqual(doc);
  });

  it("maps the default controls to a noise checker", () => {
    const [pattern] = readCheckerDocument(defaults, size).patterns;
    expect(pattern).toMatchObject({
      colors: { a: "#F2EDE4", b: "#2B1D14" },
      distortions: [{ algorithm: "simplex", amplitude: 0.6, type: "noise" }],
      grid: { columns: 8, rows: 8 },
      id: "checker",
      size: { height: 1080, width: 1080 },
    });
  });

  it("makes colours.a transparent when Background is off", () => {
    const [pattern] = readCheckerDocument({ ...defaults, [TARGETS.includeBackground]: false }, size).patterns;
    expect(pattern?.colors.a).toBe("#F2EDE400");
  });

  it("maps the centre pad (-1…1, y down) to artboard fractions", () => {
    const [pattern] = readCheckerDocument(
      { ...defaults, [TARGETS.center]: { x: 0.5, y: -1 }, [TARGETS.map]: "swirl" },
      size,
    ).patterns;
    expect(pattern?.distortions).toEqual([{ center: [0.75, 0], radius: 0.45, strength: 120, type: "swirl" }]);
  });

  it("exports no distortion for the None map", () => {
    const [pattern] = readCheckerDocument({ ...defaults, [TARGETS.map]: "none" }, size).patterns;
    expect(pattern?.distortions).toEqual([]);
  });
});
