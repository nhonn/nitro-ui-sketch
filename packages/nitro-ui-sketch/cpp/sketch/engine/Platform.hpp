#pragma once

namespace sketch::platform {

/** Prepares the platform for tgfx. Main thread, before the first GPU device is created. */
#if defined(__ANDROID__)
void attach();
#else
inline void attach() {}
#endif

} // namespace sketch::platform
