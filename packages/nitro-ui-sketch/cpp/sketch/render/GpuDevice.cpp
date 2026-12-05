#include "sketch/render/GpuDevice.hpp"

#include "tgfx/gpu/Context.h"
#include "tgfx/gpu/Device.h"

#if defined(__APPLE__)
#include "tgfx/gpu/metal/MetalDevice.h"
#else
#include "tgfx/gpu/opengl/GLDevice.h"
#endif

#include <mutex>
#include <stdexcept>

namespace sketch {

namespace {

std::shared_ptr<tgfx::Device> makeDevice() {
#if defined(__APPLE__)
  return tgfx::MetalDevice::Make();
#else
  return tgfx::GLDevice::Make();
#endif
}

// Guards only the pointer; `lockContext` serialises the GPU work itself.
std::mutex deviceMutex;
std::shared_ptr<tgfx::Device> sharedDevice;

std::shared_ptr<tgfx::Device> offscreenDevice(bool replace) {
  std::lock_guard<std::mutex> guard(deviceMutex);
  if (sharedDevice == nullptr || replace) {
    sharedDevice = makeDevice();
  }
  return sharedDevice;
}

} // namespace

OffscreenContext::OffscreenContext() {
  _device = offscreenDevice(false);
  _context = _device == nullptr ? nullptr : _device->lockContext();
  if (_context == nullptr) {
    // A lost context never comes back; retry once with a fresh device.
    _device = offscreenDevice(true);
    _context = _device == nullptr ? nullptr : _device->lockContext();
  }
  if (_context == nullptr) {
    throw std::runtime_error("nitro-ui-sketch: found no GPU to render with");
  }
}

OffscreenContext::~OffscreenContext() {
  if (_context != nullptr) {
    _device->unlock();
  }
}

} // namespace sketch
