Pod::Spec.new do |s|
  s.name           = 'WorkoutActivity'
  s.version        = '1.0.0'
  s.summary        = 'Startet, aktualisiert und beendet die Live-Aktivität des Trainings.'
  s.description    = s.summary
  s.license        = 'MIT'
  s.author         = 'Fitnesstracker'
  s.homepage       = 'https://github.com/linusm248/fitnesstracker'
  s.platforms      = { :ios => '16.4' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'
  s.frameworks = 'ActivityKit'

  s.source_files = '**/*.{h,m,swift}'
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
    'SWIFT_COMPILATION_MODE' => 'wholemodule'
  }
end
