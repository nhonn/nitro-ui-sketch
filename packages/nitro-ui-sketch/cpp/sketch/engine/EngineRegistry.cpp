#include "sketch/engine/EngineRegistry.hpp"

#include <mutex>
#include <unordered_map>

namespace sketch::EngineRegistry {

namespace {

std::mutex registryMutex;
std::unordered_map<uint32_t, std::weak_ptr<Engine>> engines;
uint32_t nextId = 1;

} // namespace

uint32_t add(const std::shared_ptr<Engine>& engine) {
  std::lock_guard<std::mutex> guard(registryMutex);
  const uint32_t id = nextId++;
  engines.emplace(id, engine);
  return id;
}

std::shared_ptr<Engine> find(uint32_t id) {
  std::lock_guard<std::mutex> guard(registryMutex);
  auto it = engines.find(id);
  return it == engines.end() ? nullptr : it->second.lock();
}

void remove(uint32_t id) {
  std::lock_guard<std::mutex> guard(registryMutex);
  engines.erase(id);
}

} // namespace sketch::EngineRegistry
