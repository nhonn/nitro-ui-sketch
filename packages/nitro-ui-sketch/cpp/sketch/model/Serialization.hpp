#pragma once

#include "sketch/model/Stroke.hpp"

#include <cstddef>
#include <cstdint>
#include <vector>

namespace sketch {

/** Little-endian "NUSK" v1 binary format. */
std::vector<uint8_t> serialize(const StrokeList& strokes);
/** Throws `std::invalid_argument` on malformed data. Trailing bytes are ignored. */
StrokeList deserialize(const uint8_t* data, size_t size);

} // namespace sketch
