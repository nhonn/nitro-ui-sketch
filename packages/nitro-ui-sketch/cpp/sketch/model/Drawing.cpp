#include "sketch/model/Drawing.hpp"

#include <algorithm>
#include <stdexcept>
#include <unordered_set>

namespace sketch {

Drawing::Drawing() : _strokes(std::make_shared<const StrokeList>()) {}

Drawing::Drawing(StrokeList strokes) : _strokes(std::make_shared<const StrokeList>(std::move(strokes))) {}

void Drawing::append(StrokeRef stroke) {
  auto next = std::make_shared<StrokeList>(*_strokes);
  next->push_back(std::move(stroke));
  commit(std::move(next));
}

bool Drawing::remove(const StrokeRef& stroke) {
  auto it = std::find(_strokes->begin(), _strokes->end(), stroke);
  if (it == _strokes->end()) {
    return false;
  }
  auto next = std::make_shared<StrokeList>();
  next->reserve(_strokes->size() - 1);
  for (const auto& existing : *_strokes) {
    if (existing != stroke) {
      next->push_back(existing);
    }
  }
  commit(std::move(next));
  return true;
}

void Drawing::replace(const StrokeList& removed, const StrokeList& added) {
  std::unordered_set<const Stroke*> removing;
  removing.reserve(removed.size());
  for (const auto& stroke : removed) {
    removing.insert(stroke.get());
  }
  auto next = std::make_shared<StrokeList>();
  next->reserve(_strokes->size() + added.size());
  bool removedAny = false;
  for (const auto& existing : *_strokes) {
    if (removing.contains(existing.get())) {
      removedAny = true;
    } else {
      next->push_back(existing);
    }
  }
  if (!removedAny && added.empty()) {
    return;
  }
  next->insert(next->end(), added.begin(), added.end());
  commit(std::move(next));
}

void Drawing::clear() {
  if (_strokes->empty()) {
    return;
  }
  commit(std::make_shared<const StrokeList>());
}

void Drawing::commit(std::shared_ptr<const StrokeList> next) {
  if (!_inTransaction || !_transactionPushed) {
    _undo.push_back(_strokes);
    if (_undo.size() > kUndoLimit) {
      _undo.pop_front();
    }
    _transactionPushed = _inTransaction;
  }
  _redo.clear();
  _strokes = std::move(next);
  ++_revision;
  if (_inTransaction) {
    _transactionChanged = true;
  } else {
    notify();
  }
}

bool Drawing::undo() {
  if (_undo.empty()) {
    return false;
  }
  _redo.push_back(_strokes);
  _strokes = _undo.back();
  _undo.pop_back();
  ++_revision;
  notify();
  return true;
}

bool Drawing::redo() {
  if (_redo.empty()) {
    return false;
  }
  _undo.push_back(_strokes);
  _strokes = _redo.back();
  _redo.pop_back();
  ++_revision;
  notify();
  return true;
}

void Drawing::beginTransaction() {
  if (_inTransaction) {
    throw std::logic_error("nitro-ui-sketch: drawing transactions cannot be nested");
  }
  _inTransaction = true;
  _transactionPushed = false;
  _transactionChanged = false;
}

void Drawing::endTransaction() {
  if (!_inTransaction) {
    return;
  }
  _inTransaction = false;
  _transactionPushed = false;
  if (_transactionChanged) {
    _transactionChanged = false;
    notify();
  }
}

uint32_t Drawing::addListener(std::function<void()> listener) {
  const uint32_t token = _nextToken++;
  _listeners.emplace_back(token, std::move(listener));
  return token;
}

void Drawing::removeListener(uint32_t token) {
  std::erase_if(_listeners, [token](const auto& entry) { return entry.first == token; });
}

void Drawing::notify() {
  // Listeners may add or remove listeners; iterate over a copy.
  const auto listeners = _listeners;
  for (const auto& [token, listener] : listeners) {
    listener();
  }
}

std::shared_ptr<Drawing> Drawing::copy() const {
  return std::make_shared<Drawing>(*_strokes);
}

} // namespace sketch
