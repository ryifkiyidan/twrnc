extern "C" void TwrncInitializeNative();

#if defined(__ANDROID__)
#include <jni.h>
JNIEXPORT jint JNICALL JNI_OnLoad(JavaVM* vm, void*) {
  TwrncInitializeNative();
  return JNI_VERSION_1_6;
}
#endif
