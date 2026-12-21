Pod::Spec.new do |s|
  s.name           = 'OfflineTranslator'
  s.version        = '1.0.0'
  s.summary        = 'On-device offline translation using Apple Translation framework'
  s.description    = 'Local Expo module for free on-device offline text translation on iOS 18+.'
  s.author         = 'Pay Abroad'
  s.homepage       = 'https://github.com/pay-abroad'
  s.platforms      = { :ios => '16.4' }
  s.source         = { :git => '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'
  s.weak_frameworks = 'Translation'

  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
    'SWIFT_COMPILATION_MODE' => 'wholemodule'
  }

  s.source_files = "**/*.{h,m,mm,swift,hpp,cpp}"
end
