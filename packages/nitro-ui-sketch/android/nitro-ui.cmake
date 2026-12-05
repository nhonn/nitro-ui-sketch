# Included by the NitroUI CLI after the NitroUiSketch static library exists.
set(SKETCH_TGFX "${CMAKE_CURRENT_LIST_DIR}/../vendor/tgfx")
set(SKETCH_TGFX_LIB "${SKETCH_TGFX}/android/${ANDROID_ABI}/libtgfx.a")
if(NOT EXISTS "${SKETCH_TGFX_LIB}")
  message(FATAL_ERROR "${SKETCH_TGFX_LIB} is missing. Run `bun install` in the nitro-ui-sketch repository.")
endif()
add_library(NitroUiSketchTgfx STATIC IMPORTED)
set_target_properties(NitroUiSketchTgfx PROPERTIES IMPORTED_LOCATION "${SKETCH_TGFX_LIB}")
target_include_directories(NitroUiSketch PRIVATE "${SKETCH_TGFX}/include")
target_link_libraries(NitroUiSketch log android EGL GLESv2 GLESv3 jnigraphics NitroUiSketchTgfx)
# The JNI entry points are only referenced from Java; keep them in the runtime library.
target_link_options(NitroUiSketch INTERFACE "LINKER:--undefined-glob=Java_com_margelo_nitro_nitrouisketch_*")
