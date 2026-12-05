package com.margelo.nitro.nitrouisketch

import android.widget.FrameLayout
import androidx.annotation.Keep
import com.facebook.proguard.annotations.DoNotStrip
import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.NativeView
import com.margelo.nitro.renderer.ViewOperations
import com.margelo.nitro.renderer.ViewState

/** Android has no system glass material, so the backdrop shows its fallback colour. */
@Keep
@DoNotStrip
class HybridGlassView private constructor(
  override val nativeState: ViewState,
) : HybridGlassViewSpec(), NativeView, ViewOperations by nativeState {
  init {
    nativeState.bind(this)
  }

  override var glassStyle: GlassStyle = GlassStyle.REGULAR

  override var glassTint: Double? = null

  override var fallbackColor: Double? = null
    set(value) {
      field = value
      nativeState.setBackgroundColor(value)
    }

  companion object : HybridGlassViewSpec.Companion {
    override fun constructor(): HybridGlassView =
      HybridGlassView(ViewState(FrameLayout(AndroidHost.context)))
  }
}
