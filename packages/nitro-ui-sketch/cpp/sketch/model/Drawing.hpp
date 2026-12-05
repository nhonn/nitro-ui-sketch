#pragma once

#include "sketch/model/Stroke.hpp"

#include <cstdint>
#include <deque>
#include <functional>
#include <memory>
#include <utility>
#include <vector>

namespace sketch {

/**
 * Ordered strokes plus snapshot-based undo history. Main thread only;
 * `strokes()` snapshots are immutable and may be handed to other threads.
 */
class Drawing final {
 public:
  Drawing();
  explicit Drawing(StrokeList strokes);

  std::shared_ptr<const StrokeList> strokes() const { return _strokes; }
  uint64_t revision() const { return _revision; }
  Rect bounds() const { return boundsOf(*_strokes); }

  void append(StrokeRef stroke);
  /** Pointer identity; returns false when absent. */
  bool remove(const StrokeRef& stroke);
  /** Removes `removed` (by pointer) and appends `added`; no-op when nothing changes. */
  void replace(const StrokeList& removed, const StrokeList& added);
  void clear();

  bool canUndo() const { return !_undo.empty(); }
  bool canRedo() const { return !_redo.empty(); }
  bool undo();
  bool redo();

  /** Groups mutations into one undo step and one notification. Not nestable. */
  void beginTransaction();
  void endTransaction();

  uint32_t addListener(std::function<void()> listener);
  void removeListener(uint32_t token);

  /** Same strokes, empty history, no listeners. */
  std::shared_ptr<Drawing> copy() const;

  static constexpr size_t kUndoLimit = 100;

 private:
  void commit(std::shared_ptr<const StrokeList> next);
  void notify();

  std::shared_ptr<const StrokeList> _strokes;
  uint64_t _revision = 0;
  std::deque<std::shared_ptr<const StrokeList>> _undo;
  std::vector<std::shared_ptr<const StrokeList>> _redo;
  bool _inTransaction = false;
  bool _transactionPushed = false;
  bool _transactionChanged = false;
  uint32_t _nextToken = 1;
  std::vector<std::pair<uint32_t, std::function<void()>>> _listeners;
};

} // namespace sketch
