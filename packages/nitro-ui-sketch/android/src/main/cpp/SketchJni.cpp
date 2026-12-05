// JNI bridge of SketchTextureView: one engine per view, an EGL tgfx::Window from the Java Surface.
#include <android/native_window_jni.h>
#include <jni.h>

#include <algorithm>
#include <memory>
#include <vector>

#include "sketch/engine/Engine.hpp"
#include "sketch/engine/Platform.hpp"
#include "tgfx/core/ColorSpace.h"
#include "tgfx/gpu/opengl/egl/EGLWindow.h"

namespace {

JavaVM* gVm = nullptr;

// Wakes come from the main thread today, but attach anyway so any thread may publish a frame.
JNIEnv* wakeEnv() {
  JNIEnv* env = nullptr;
  if (gVm == nullptr) {
    return nullptr;
  }
  if (gVm->GetEnv(reinterpret_cast<void**>(&env), JNI_VERSION_1_6) == JNI_OK) {
    return env;
  }
  return gVm->AttachCurrentThreadAsDaemon(&env, nullptr) == JNI_OK ? env : nullptr;
}

struct AndroidSketchView {
  std::shared_ptr<sketch::Engine> engine;
  ANativeWindow* window = nullptr;
  jobject wakeTarget = nullptr;
  jmethodID requestRender = nullptr;

  void releaseWindow() {
    engine->setWindow(nullptr);
    if (window != nullptr) {
      ANativeWindow_release(window);
      window = nullptr;
    }
  }
};

AndroidSketchView* asView(jlong ptr) {
  return reinterpret_cast<AndroidSketchView*>(ptr);
}

constexpr int kFloatsPerSample = 6;

sketch::TouchSample sampleAt(const std::vector<float>& values, size_t index, bool stylus) {
  const float* v = values.data() + index * kFloatsPerSample;
  sketch::TouchSample sample;
  sample.x = v[0];
  sample.y = v[1];
  sample.time = v[2];
  sample.force = v[3];
  sample.altitude = v[4];
  sample.azimuth = v[5];
  sample.stylus = stylus;
  return sample;
}

} // namespace

extern "C" {

JNIEXPORT jlong JNICALL Java_com_margelo_nitro_nitrouisketch_SketchNative_create(JNIEnv*, jobject) {
  sketch::platform::attach();
  auto* view = new AndroidSketchView();
  view->engine = sketch::Engine::create();
  return reinterpret_cast<jlong>(view);
}

JNIEXPORT jint JNICALL Java_com_margelo_nitro_nitrouisketch_SketchNative_engineId(JNIEnv*, jobject, jlong ptr) {
  return static_cast<jint>(asView(ptr)->engine->id());
}

JNIEXPORT void JNICALL Java_com_margelo_nitro_nitrouisketch_SketchNative_setWakeTarget(JNIEnv* env, jobject, jlong ptr,
                                                                                    jobject target) {
  auto* view = asView(ptr);
  env->GetJavaVM(&gVm);
  view->wakeTarget = env->NewGlobalRef(target);
  jclass type = env->GetObjectClass(target);
  view->requestRender = env->GetMethodID(type, "requestRender", "()V");
  env->DeleteLocalRef(type);
  if (view->requestRender == nullptr) {
    env->ExceptionClear();
    return;
  }
  jobject wakeTarget = view->wakeTarget;
  jmethodID requestRender = view->requestRender;
  view->engine->setWakeCallback([wakeTarget, requestRender] {
    JNIEnv* wake = wakeEnv();
    if (wake != nullptr) {
      wake->CallVoidMethod(wakeTarget, requestRender);
    }
  });
}

JNIEXPORT void JNICALL Java_com_margelo_nitro_nitrouisketch_SketchNative_surfaceCreated(JNIEnv* env, jobject,
                                                                                     jlong ptr, jobject surface) {
  auto* view = asView(ptr);
  view->releaseWindow();
  view->window = ANativeWindow_fromSurface(env, surface);
  if (view->window == nullptr) {
    return;
  }
  view->engine->setWindow(tgfx::EGLWindow::MakeFrom(view->window, nullptr, tgfx::ColorSpace::SRGB()));
}

JNIEXPORT void JNICALL Java_com_margelo_nitro_nitrouisketch_SketchNative_surfaceDestroyed(JNIEnv*, jobject, jlong ptr) {
  asView(ptr)->releaseWindow();
}

JNIEXPORT void JNICALL Java_com_margelo_nitro_nitrouisketch_SketchNative_resize(JNIEnv*, jobject, jlong ptr,
                                                                             jint widthPx, jint heightPx,
                                                                             jfloat density) {
  const float scale = density > 0 ? density : 1;
  asView(ptr)->engine->resize(static_cast<float>(widthPx) / scale, static_cast<float>(heightPx) / scale, scale);
}

JNIEXPORT void JNICALL Java_com_margelo_nitro_nitrouisketch_SketchNative_draw(JNIEnv*, jobject, jlong ptr) {
  asView(ptr)->engine->draw();
}

JNIEXPORT void JNICALL Java_com_margelo_nitro_nitrouisketch_SketchNative_touchDown(JNIEnv*, jobject, jlong ptr) {
  asView(ptr)->engine->touchDown();
}

JNIEXPORT void JNICALL Java_com_margelo_nitro_nitrouisketch_SketchNative_touch(JNIEnv* env, jobject, jlong ptr,
                                                                            jint action, jfloatArray samples,
                                                                            jint count, jint predictedCount,
                                                                            jboolean stylus) {
  auto& engine = *asView(ptr)->engine;
  const size_t total = static_cast<size_t>(std::max(0, count) + std::max(0, predictedCount));
  std::vector<float> values(total * kFloatsPerSample);
  if (total > 0) {
    env->GetFloatArrayRegion(samples, 0, static_cast<jsize>(values.size()), values.data());
  }
  const bool isStylus = stylus == JNI_TRUE;
  switch (action) {
    case 0:
      if (count >= 1) engine.touchBegan(sampleAt(values, 0, isStylus));
      break;
    case 1: {
      std::vector<sketch::TouchSample> real;
      std::vector<sketch::TouchSample> predicted;
      real.reserve(static_cast<size_t>(count));
      for (size_t i = 0; i < static_cast<size_t>(count); ++i) real.push_back(sampleAt(values, i, isStylus));
      for (size_t i = static_cast<size_t>(count); i < total; ++i) predicted.push_back(sampleAt(values, i, isStylus));
      engine.touchMoved(real, predicted);
      break;
    }
    case 2:
      if (count >= 1) engine.touchEnded(sampleAt(values, 0, isStylus));
      break;
    default:
      engine.touchCancelled();
      break;
  }
}

JNIEXPORT jboolean JNICALL Java_com_margelo_nitro_nitrouisketch_SketchNative_fingerDraws(JNIEnv*, jobject, jlong ptr) {
  return asView(ptr)->engine->fingerDraws() ? JNI_TRUE : JNI_FALSE;
}

JNIEXPORT void JNICALL Java_com_margelo_nitro_nitrouisketch_SketchNative_beginViewportGesture(JNIEnv*, jobject,
                                                                                           jlong ptr) {
  asView(ptr)->engine->beginViewportGesture();
}

JNIEXPORT void JNICALL Java_com_margelo_nitro_nitrouisketch_SketchNative_zoomBy(JNIEnv*, jobject, jlong ptr,
                                                                             jfloat scale, jfloat focusX,
                                                                             jfloat focusY) {
  asView(ptr)->engine->zoomBy(scale, focusX, focusY);
}

JNIEXPORT void JNICALL Java_com_margelo_nitro_nitrouisketch_SketchNative_panBy(JNIEnv*, jobject, jlong ptr, jfloat dx,
                                                                            jfloat dy) {
  asView(ptr)->engine->panBy(dx, dy);
}

JNIEXPORT void JNICALL Java_com_margelo_nitro_nitrouisketch_SketchNative_endViewportGesture(JNIEnv*, jobject,
                                                                                         jlong ptr) {
  asView(ptr)->engine->endViewportGesture();
}

JNIEXPORT jboolean JNICALL Java_com_margelo_nitro_nitrouisketch_SketchNative_rulerContains(JNIEnv*, jobject, jlong ptr,
                                                                                        jfloat x, jfloat y) {
  return asView(ptr)->engine->rulerContains(x, y) ? JNI_TRUE : JNI_FALSE;
}

JNIEXPORT void JNICALL Java_com_margelo_nitro_nitrouisketch_SketchNative_beginRulerGesture(JNIEnv*, jobject,
                                                                                        jlong ptr) {
  asView(ptr)->engine->beginRulerGesture();
}

JNIEXPORT void JNICALL Java_com_margelo_nitro_nitrouisketch_SketchNative_transformRulerBy(
    JNIEnv*, jobject, jlong ptr, jfloat dx, jfloat dy, jfloat rotation, jfloat focusX, jfloat focusY) {
  asView(ptr)->engine->transformRulerBy(dx, dy, rotation, focusX, focusY);
}

/** Render thread: frees the GPU surface. The handle stays valid for `destroy`. */
JNIEXPORT void JNICALL Java_com_margelo_nitro_nitrouisketch_SketchNative_detach(JNIEnv*, jobject, jlong ptr) {
  asView(ptr)->releaseWindow();
}

/** Main thread, after `detach`: destroys the engine and the handle. */
JNIEXPORT void JNICALL Java_com_margelo_nitro_nitrouisketch_SketchNative_destroy(JNIEnv* env, jobject, jlong ptr) {
  auto* view = asView(ptr);
  view->engine->setWakeCallback(nullptr);
  if (view->wakeTarget != nullptr) {
    env->DeleteGlobalRef(view->wakeTarget);
  }
  delete view;
}

} // extern "C"
