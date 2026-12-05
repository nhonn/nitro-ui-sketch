package com.margelo.nitro.nitrouisketch

import android.os.Handler
import android.os.HandlerThread
import android.os.Process

/** The thread every sketch canvas renders on. */
internal object SketchRenderThread {
  private val thread = HandlerThread("NitroUiSketchRender", Process.THREAD_PRIORITY_DISPLAY).apply { start() }
  val handler = Handler(thread.looper)
}
