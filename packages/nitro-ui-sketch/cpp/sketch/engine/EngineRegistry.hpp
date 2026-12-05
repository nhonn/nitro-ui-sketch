#pragma once

#include <cstdint>
#include <memory>

namespace sketch {

class Engine;

/** Maps engine ids (handed to JavaScript) to live engines. Thread-safe. */
namespace EngineRegistry {

uint32_t add(const std::shared_ptr<Engine>& engine);
std::shared_ptr<Engine> find(uint32_t id);
void remove(uint32_t id);

} // namespace EngineRegistry

} // namespace sketch
