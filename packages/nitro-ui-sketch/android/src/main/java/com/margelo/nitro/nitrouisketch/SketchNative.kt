package com.margelo.nitro.nitrouisketch

import android.view.Surface

/** JNI entry points of `SketchJni.cpp`. `ptr` is the native view handle from [create]. */
internal object SketchNative {
  external fun create(): Long
  external fun engineId(ptr: Long): Int
  external fun setWakeTarget(ptr: Long, target: Any)
  external fun surfaceCreated(ptr: Long, surface: Surface)
  external fun surfaceDestroyed(ptr: Long)
  external fun resize(ptr: Long, widthPx: Int, heightPx: Int, density: Float)
  external fun draw(ptr: Long)

  /** The first pointer of a gesture went down, before it is routed. */
  external fun touchDown(ptr: Long)

  /**
   * [samples] holds 6 floats per sample (x, y in dp, seconds since down, force, altitude, azimuth):
   * [count] real samples, then [predictedCount] predicted ones.
   * [action]: 0 began, 1 moved, 2 ended, 3 cancelled.
   */
  external fun touch(ptr: Long, action: Int, samples: FloatArray, count: Int, predictedCount: Int, stylus: Boolean)
  external fun fingerDraws(ptr: Long): Boolean
  external fun beginViewportGesture(ptr: Long)
  external fun zoomBy(ptr: Long, scale: Float, focusX: Float, focusY: Float)
  external fun panBy(ptr: Long, dx: Float, dy: Float)
  external fun endViewportGesture(ptr: Long)
  external fun rulerContains(ptr: Long, x: Float, y: Float): Boolean
  external fun beginRulerGesture(ptr: Long)
  external fun transformRulerBy(ptr: Long, dx: Float, dy: Float, rotation: Float, focusX: Float, focusY: Float)
  external fun detach(ptr: Long)
  external fun destroy(ptr: Long)

  const val ACTION_BEGAN = 0
  const val ACTION_MOVED = 1
  const val ACTION_ENDED = 2
  const val ACTION_CANCELLED = 3
  const val FLOATS_PER_SAMPLE = 6
}
