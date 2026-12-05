#pragma once

#include <memory>

namespace tgfx {
class Context;
class Device;
} // namespace tgfx

namespace sketch {

/**
 * Locks the process-wide windowless GPU device for the lifetime of this object.
 * Throws `std::runtime_error` when no GPU context can be created.
 */
class OffscreenContext final {
 public:
  OffscreenContext();
  ~OffscreenContext();
  OffscreenContext(const OffscreenContext&) = delete;
  OffscreenContext& operator=(const OffscreenContext&) = delete;

  tgfx::Context* get() const { return _context; }

 private:
  std::shared_ptr<tgfx::Device> _device;
  tgfx::Context* _context = nullptr;
};

} // namespace sketch
