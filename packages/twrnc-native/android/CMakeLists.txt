cmake_minimum_required(VERSION 3.13)
project(twrnc)

set(CMAKE_CXX_STANDARD 20)

add_library(twrnc SHARED
  ../cpp/HybridTwrncEngine.cpp
  ../cpp/TwrncOnLoad.cpp
)

find_package(ReactAndroid REQUIRED CONFIG)
find_package(fbjni REQUIRED CONFIG)

target_include_directories(twrnc PRIVATE ../cpp)
target_link_libraries(twrnc ReactAndroid::reactnativejni fbjni::fbjni)
