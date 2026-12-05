#include "sketch/engine/Platform.hpp"

#include <fbjni/fbjni.h>
#include <jni.h>
#include <tgfx/platform/android/JNIEnvironment.h>

#include <mutex>

namespace sketch::platform {

void attach() {
  static std::once_flag once;
  std::call_once(once, [] {
    JavaVM* vm = nullptr;
    facebook::jni::Environment::current()->GetJavaVM(&vm);
    tgfx::JNIEnvironment::SetJavaVM(vm);
  });
}

} // namespace sketch::platform
