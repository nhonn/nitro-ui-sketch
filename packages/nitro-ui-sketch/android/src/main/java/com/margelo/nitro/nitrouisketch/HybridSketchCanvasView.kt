package com.margelo.nitro.nitrouisketch

import androidx.annotation.Keep
import com.facebook.proguard.annotations.DoNotStrip
import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.NativeView
import com.margelo.nitro.renderer.ViewOperations
import com.margelo.nitro.renderer.ViewState

@Keep
@DoNotStrip
class HybridSketchCanvasView private constructor(
  private val canvas: SketchTextureView,
  override val nativeState: ViewState,
) : HybridSketchCanvasViewSpec(), NativeView, ViewOperations by nativeState {
  init {
    nativeState.bind(this)
  }

  override val engineId: Double
    get() = canvas.engineId.toDouble()

  protected fun finalize() {
    canvas.release()
  }

  companion object : HybridSketchCanvasViewSpec.Companion {
    override fun constructor(): HybridSketchCanvasView {
      val canvas = SketchTextureView(AndroidHost.context)
      return HybridSketchCanvasView(canvas, ViewState(canvas))
    }
  }
}
