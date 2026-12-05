#include "check.hpp"

int main() {
  serializationTests();
  drawingTests();
  eraserTests();
  lassoTests();
  strokeBuilderTests();
  viewportTests();
  rulerTests();
  if (check::failed > 0) {
    std::fprintf(stderr, "%d of %d checks failed\n", check::failed, check::failed + check::passed);
    return 1;
  }
  std::printf("%d checks passed\n", check::passed);
  return 0;
}
