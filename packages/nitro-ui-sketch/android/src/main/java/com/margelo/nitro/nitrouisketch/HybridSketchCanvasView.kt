package com.margelo.nitro.nitrouisketch

import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.widget.FrameLayout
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
      // TextureView throws on setBackground, so the renderer's background/border lives on this host;
      // the canvas surface is transparent and fills it.
      val host = FrameLayout(AndroidHost.context)
      host.addView(canvas, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT))
      return HybridSketchCanvasView(canvas, ViewState(host))
    }
  }
}
