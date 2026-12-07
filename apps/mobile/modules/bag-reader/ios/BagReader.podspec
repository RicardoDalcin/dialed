Pod::Spec.new do |s|
  s.name           = 'BagReader'
  s.version        = '0.1.0'
  s.summary        = 'Reads coffee bag labels on device'
  s.description    = 'Vision text recognition, then Apple Foundation Models to pick out the fields.'
  s.author         = ''
  s.homepage       = 'https://docs.expo.dev/modules/'
  s.platforms      = { :ios => '16.4' }
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'
  # Weak, so the app still launches on iOS versions without Foundation Models.
  s.weak_frameworks = 'FoundationModels'

  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
  }

  s.source_files = "**/*.{h,m,mm,swift,hpp,cpp}"
end
