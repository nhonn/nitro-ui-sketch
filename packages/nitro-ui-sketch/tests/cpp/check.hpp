#pragma once

#include <cstdio>
#include <stdexcept>
#include <string>

namespace check {

inline int passed = 0;
inline int failed = 0;

inline void record(bool ok, const char* expression, const char* file, int line) {
  if (ok) {
    ++passed;
  } else {
    ++failed;
    std::fprintf(stderr, "%s:%d: CHECK failed: %s\n", file, line, expression);
  }
}

} // namespace check

#define CHECK(cond) ::check::record(static_cast<bool>(cond), #cond, __FILE__, __LINE__)

/** Checks that `expr` throws an exception whose message contains `text`. */
#define CHECK_THROWS(expr, text)                                                              \
  do {                                                                                        \
    bool matched = false;                                                                     \
    try {                                                                                     \
      (void)(expr);                                                                           \
    } catch (const std::exception& error) {                                                   \
      matched = std::string(error.what()).find(text) != std::string::npos;                    \
    }                                                                                         \
    ::check::record(matched, #expr " throws \"" text "\"", __FILE__, __LINE__);               \
  } while (false)

void serializationTests();
void drawingTests();
void eraserTests();
void lassoTests();
void strokeBuilderTests();
void rulerTests();
void viewportTests();
