require "json"

package = JSON.parse(File.read(File.join(__dir__, "package.json")))

Pod::Spec.new do |s|
  s.name         = "Twrnc"
  s.version      = package["version"]
  s.summary      = "Nitro C++ style engine for twrnc"
  s.homepage     = package["repository"]["url"] if package["repository"]
  s.license      = package["license"]
  s.authors      = package["author"] || "twrnc"

  s.platforms    = { :ios => "15.1" }
  s.source       = { :git => "https://github.com/jaredh159/tailwind-react-native-classnames.git", :tag => "#{s.version}" }
  s.source_files = "cpp/**/*.{hpp,cpp}"
  s.public_header_files = "cpp/**/*.hpp"

  s.dependency "React-Core"
  s.dependency "React-RCTFabric"
  s.dependency "react-native-nitro-modules"

  install_modules_dependencies(s)
end
