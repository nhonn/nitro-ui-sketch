package com.margelo.nitro.nitrouisketch

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.SurfaceTexture
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.view.MotionEvent
import android.view.MotionPredictor
import android.view.Surface
import android.view.TextureView
import androidx.annotation.Keep
import com.facebook.proguard.annotations.DoNotStrip
import kotlin.math.PI
import kotlin.math.atan2
import kotlin.math.hypot

/** The ink canvas surface: one native engine, its render-thread drawing and its touches. */
@SuppressLint("ViewConstructor")
internal class SketchTextureView(context: Context) : TextureView(context), TextureView.SurfaceTextureListener {
  private enum class Mode { NONE, STROKE, IGNORED, PAN, TRANSFORM, RULER }

  private val lock = Any()
  @Volatile private var nativePtr: Long = SketchNative.create()
  private val renderHandler = SketchRenderThread.handler
  private val mainHandler = Handler(Looper.getMainLooper())
  private val drawRunnable = Runnable {
    val ptr = nativePtr
    if (ptr != 0L) SketchNative.draw(ptr)
  }

  val engineId: Int = SketchNative.engineId(nativePtr)

  private var mode = Mode.NONE
  private var strokePointerId = -1
  private var strokeIsStylus = false
  private var gestureBegun = false
  private var needsBaseline = false
  private var lastX = 0f
  private var lastY = 0f
  private var lastSpan = 0f
  private var lastAngle = 0f
  private var samples = FloatArray(SketchNative.FLOATS_PER_SAMPLE * 16)
  private var predictor: MotionPredictor? = null

  init {
    isOpaque = false
    surfaceTextureListener = this
    SketchNative.setWakeTarget(nativePtr, this)
  }

  /** Called from native code on any thread when the engine has a new frame. */
  @Keep
  @DoNotStrip
  fun requestRender() {
    renderHandler.removeCallbacks(drawRunnable)
    renderHandler.post(drawRunnable)
  }

  /** Frees the engine. Idempotent; safe from any thread. */
  fun release() {
    val ptr = synchronized(lock) {
      val current = nativePtr
      nativePtr = 0L
      current
    }
    if (ptr == 0L) return
    renderHandler.post {
      SketchNative.detach(ptr)
      // The engine must die on the main thread, where its drawing lives.
      mainHandler.post { SketchNative.destroy(ptr) }
    }
  }

  override fun onSurfaceTextureAvailable(surfaceTexture: SurfaceTexture, width: Int, height: Int) {
    val density = resources.displayMetrics.density
    renderHandler.post {
      val ptr = nativePtr
      if (ptr != 0L) {
        SketchNative.surfaceCreated(ptr, Surface(surfaceTexture))
        SketchNative.draw(ptr)
      }
    }
    resize(width, height, density)
  }

  override fun onSurfaceTextureSizeChanged(surfaceTexture: SurfaceTexture, width: Int, height: Int) {
    resize(width, height, resources.displayMetrics.density)
  }

  private fun resize(width: Int, height: Int, density: Float) {
    // The engine's viewport is main-thread state; the resize publishes a frame, which wakes the renderer.
    val ptr = nativePtr
    if (ptr != 0L) SketchNative.resize(ptr, width, height, density)
  }

  // False keeps ownership, so the SurfaceTexture is released after the renderer let go of it.
  override fun onSurfaceTextureDestroyed(surfaceTexture: SurfaceTexture): Boolean {
    renderHandler.postAtFrontOfQueue {
      val ptr = nativePtr
      if (ptr != 0L) SketchNative.surfaceDestroyed(ptr)
      surfaceTexture.release()
    }
    return false
  }

  override fun onSurfaceTextureUpdated(surfaceTexture: SurfaceTexture) {}

  // MARK: Touches

  @SuppressLint("ClickableViewAccessibility")
  override fun onTouchEvent(event: MotionEvent): Boolean {
    val ptr = nativePtr
    if (ptr == 0L) return false
    val density = resources.displayMetrics.density
    if (Build.VERSION.SDK_INT >= 34) recordPrediction(event)
    when (event.actionMasked) {
      MotionEvent.ACTION_DOWN -> onDown(ptr, event, density)
      MotionEvent.ACTION_POINTER_DOWN -> onPointerDown(ptr, event)
      MotionEvent.ACTION_MOVE -> onMove(ptr, event, density)
      MotionEvent.ACTION_POINTER_UP -> onPointerUp(ptr, event, density)
      MotionEvent.ACTION_UP -> onUp(ptr, event, density, cancelled = false)
      MotionEvent.ACTION_CANCEL -> onUp(ptr, event, density, cancelled = true)
    }
    return true
  }

  private fun onDown(ptr: Long, event: MotionEvent, density: Float) {
    val toolType = event.getToolType(0)
    val stylus = toolType == MotionEvent.TOOL_TYPE_STYLUS || toolType == MotionEvent.TOOL_TYPE_ERASER
    gestureBegun = false
    SketchNative.touchDown(ptr)
    if (!stylus && SketchNative.rulerContains(ptr, event.x / density, event.y / density)) {
      // A finger on the ruler moves it; a second finger turns it.
      mode = Mode.RULER
      needsBaseline = true
      parent?.requestDisallowInterceptTouchEvent(true)
      SketchNative.beginRulerGesture(ptr)
    } else if (stylus || SketchNative.fingerDraws(ptr)) {
      mode = Mode.STROKE
      strokePointerId = event.getPointerId(0)
      strokeIsStylus = stylus
      parent?.requestDisallowInterceptTouchEvent(true)
      packCurrent(event, 0, 0, density)
      SketchNative.touch(ptr, SketchNative.ACTION_BEGAN, samples, 1, 0, stylus)
    } else {
      mode = Mode.PAN
      beginGesture(ptr)
      lastX = event.x
      lastY = event.y
    }
  }

  private fun onPointerDown(ptr: Long, event: MotionEvent) {
    when (mode) {
      Mode.STROKE -> {
        // Palm rejection: a stylus stroke ignores other touches.
        if (strokeIsStylus) return
        SketchNative.touch(ptr, SketchNative.ACTION_CANCELLED, samples, 0, 0, false)
        enterTransform(ptr)
      }
      Mode.PAN, Mode.TRANSFORM -> enterTransform(ptr)
      Mode.RULER -> needsBaseline = true
      Mode.NONE, Mode.IGNORED -> {}
    }
  }

  private fun enterTransform(ptr: Long) {
    mode = Mode.TRANSFORM
    beginGesture(ptr)
    needsBaseline = true
    parent?.requestDisallowInterceptTouchEvent(true)
  }

  private fun beginGesture(ptr: Long) {
    if (!gestureBegun) {
      gestureBegun = true
      SketchNative.beginViewportGesture(ptr)
    }
  }

  private fun onMove(ptr: Long, event: MotionEvent, density: Float) {
    when (mode) {
      Mode.STROKE -> {
        val index = event.findPointerIndex(strokePointerId)
        if (index < 0) return
        val count = event.historySize + 1
        ensureCapacity(count)
        for (position in 0 until event.historySize) packHistorical(event, index, position, position, density)
        packCurrent(event, index, count - 1, density)
        val predicted = if (Build.VERSION.SDK_INT >= 34) packPrediction(event, count, density) else 0
        SketchNative.touch(ptr, SketchNative.ACTION_MOVED, samples, count, predicted, strokeIsStylus)
      }
      Mode.TRANSFORM -> {
        if (event.pointerCount < 2) return
        val cx = (event.getX(0) + event.getX(1)) / 2
        val cy = (event.getY(0) + event.getY(1)) / 2
        val span = hypot(event.getX(0) - event.getX(1), event.getY(0) - event.getY(1))
        if (!needsBaseline && lastSpan > 0f && span > 0f) {
          SketchNative.zoomBy(ptr, span / lastSpan, cx / density, cy / density)
          SketchNative.panBy(ptr, (cx - lastX) / density, (cy - lastY) / density)
        }
        needsBaseline = false
        lastX = cx
        lastY = cy
        lastSpan = span
      }
      Mode.PAN -> {
        SketchNative.panBy(ptr, (event.x - lastX) / density, (event.y - lastY) / density)
        lastX = event.x
        lastY = event.y
      }
      Mode.RULER -> moveRuler(ptr, event, density)
      Mode.NONE, Mode.IGNORED -> {}
    }
  }

  /** Moves the ruler with the first one or two pointers, turning it with two. */
  private fun moveRuler(ptr: Long, event: MotionEvent, density: Float) {
    val two = event.pointerCount >= 2
    val cx = if (two) (event.getX(0) + event.getX(1)) / 2 else event.getX(0)
    val cy = if (two) (event.getY(0) + event.getY(1)) / 2 else event.getY(0)
    val angle = if (two) atan2(event.getY(1) - event.getY(0), event.getX(1) - event.getX(0)) else lastAngle
    if (!needsBaseline) {
      var turn = angle - lastAngle
      if (turn > PI) turn -= (2 * PI).toFloat()
      if (turn < -PI) turn += (2 * PI).toFloat()
      SketchNative.transformRulerBy(
        ptr, (cx - lastX) / density, (cy - lastY) / density, turn, lastX / density, lastY / density,
      )
    }
    needsBaseline = false
    lastX = cx
    lastY = cy
    lastAngle = angle
  }

  private fun onPointerUp(ptr: Long, event: MotionEvent, density: Float) {
    val lifted = event.actionIndex
    when (mode) {
      Mode.STROKE -> {
        if (event.getPointerId(lifted) != strokePointerId) return
        packCurrent(event, lifted, 0, density)
        SketchNative.touch(ptr, SketchNative.ACTION_ENDED, samples, 1, 0, strokeIsStylus)
        mode = Mode.IGNORED
      }
      Mode.TRANSFORM -> {
        if (event.pointerCount - 1 == 1) {
          val remaining = if (lifted == 0) 1 else 0
          mode = Mode.PAN
          lastX = event.getX(remaining)
          lastY = event.getY(remaining)
        } else {
          needsBaseline = true
        }
      }
      Mode.RULER -> needsBaseline = true
      Mode.PAN, Mode.NONE, Mode.IGNORED -> {}
    }
  }

  private fun onUp(ptr: Long, event: MotionEvent, density: Float, cancelled: Boolean) {
    when (mode) {
      Mode.STROKE -> {
        if (cancelled) {
          SketchNative.touch(ptr, SketchNative.ACTION_CANCELLED, samples, 0, 0, strokeIsStylus)
        } else {
          val index = event.findPointerIndex(strokePointerId).coerceAtLeast(0)
          packCurrent(event, index, 0, density)
          SketchNative.touch(ptr, SketchNative.ACTION_ENDED, samples, 1, 0, strokeIsStylus)
        }
      }
      Mode.PAN, Mode.TRANSFORM, Mode.RULER, Mode.NONE, Mode.IGNORED -> {}
    }
    if (gestureBegun) {
      gestureBegun = false
      SketchNative.endViewportGesture(ptr)
    }
    mode = Mode.NONE
    strokePointerId = -1
  }

  // MARK: Samples

  private fun ensureCapacity(count: Int) {
    val needed = count * SketchNative.FLOATS_PER_SAMPLE
    if (samples.size < needed) samples = FloatArray(needed * 2)
  }

  private fun put(slot: Int, x: Float, y: Float, time: Long, downTime: Long, pressure: Float, tilt: Float, orientation: Float) {
    val offset = slot * SketchNative.FLOATS_PER_SAMPLE
    samples[offset] = x
    samples[offset + 1] = y
    samples[offset + 2] = (time - downTime) / 1000f
    samples[offset + 3] = if (strokeIsStylus) pressure.coerceIn(0f, 1f) else -1f
    samples[offset + 4] = (PI / 2).toFloat() - tilt
    samples[offset + 5] = orientation - (PI / 2).toFloat()
  }

  private fun packCurrent(event: MotionEvent, index: Int, slot: Int, density: Float) {
    ensureCapacity(slot + 1)
    put(
      slot, event.getX(index) / density, event.getY(index) / density, event.eventTime, event.downTime,
      event.getPressure(index), event.getAxisValue(MotionEvent.AXIS_TILT, index), event.getOrientation(index),
    )
  }

  private fun packHistorical(event: MotionEvent, index: Int, position: Int, slot: Int, density: Float) {
    put(
      slot, event.getHistoricalX(index, position) / density, event.getHistoricalY(index, position) / density,
      event.getHistoricalEventTime(position), event.downTime, event.getHistoricalPressure(index, position),
      event.getHistoricalAxisValue(MotionEvent.AXIS_TILT, index, position),
      event.getHistoricalOrientation(index, position),
    )
  }

  private fun recordPrediction(event: MotionEvent) {
    if (Build.VERSION.SDK_INT < 34) return
    if (event.actionMasked == MotionEvent.ACTION_DOWN) {
      predictor = MotionPredictor(context).takeIf { it.isPredictionAvailable(event.deviceId, event.source) }
    }
    predictor?.record(event)
  }

  /** Appends predicted samples after [first]; returns how many. */
  private fun packPrediction(event: MotionEvent, first: Int, density: Float): Int {
    if (Build.VERSION.SDK_INT < 34) return 0
    val predicted = predictor?.predict(event.eventTimeNanos + 8_000_000L) ?: return 0
    try {
      val index = predicted.findPointerIndex(strokePointerId)
      if (index < 0) return 0
      val count = predicted.historySize + 1
      ensureCapacity(first + count)
      for (position in 0 until predicted.historySize) {
        packHistorical(predicted, index, position, first + position, density)
        // Predictions carry their own down time; keep times relative to the stroke's.
        samples[(first + position) * SketchNative.FLOATS_PER_SAMPLE + 2] =
          (predicted.getHistoricalEventTime(position) - event.downTime) / 1000f
      }
      packCurrent(predicted, index, first + count - 1, density)
      samples[(first + count - 1) * SketchNative.FLOATS_PER_SAMPLE + 2] = (predicted.eventTime - event.downTime) / 1000f
      return count
    } finally {
      predicted.recycle()
    }
  }
}
