class MinHeap {
  constructor(compare) {
    this.compare = compare;
    this.items = [];
  }

  size() {
    return this.items.length;
  }

  peek() {
    return this.items[0];
  }

  push(item) {
    this.items.push(item);
    this._siftUp(this.items.length - 1);
  }

  pop() {
    if (this.items.length === 0) return undefined;
    const top = this.items[0];
    const last = this.items.pop();
    if (this.items.length > 0) {
      this.items[0] = last;
      this._siftDown(0);
    }
    return top;
  }

  _siftUp(idx) {
    while (idx > 0) {
      const parent = Math.floor((idx - 1) / 2);
      if (this.compare(this.items[idx], this.items[parent]) < 0) {
        [this.items[idx], this.items[parent]] = [this.items[parent], this.items[idx]];
        idx = parent;
      } else break;
    }
  }

  _siftDown(idx) {
    const n = this.items.length;
    while (true) {
      let left = idx * 2 + 1;
      let right = idx * 2 + 2;
      let smallest = idx;
      if (left < n && this.compare(this.items[left], this.items[smallest]) < 0) smallest = left;
      if (right < n && this.compare(this.items[right], this.items[smallest]) < 0) smallest = right;
      if (smallest !== idx) {
        [this.items[idx], this.items[smallest]] = [this.items[smallest], this.items[idx]];
        idx = smallest;
      } else break;
    }
  }
}

const DEFAULT_WEIGHTS = { placement: 3, result: 2, event: 1 };

function compareIdsAscending(a, b) {
  return String(a).localeCompare(String(b));
}

function compareIdsDescending(a, b) {
  return String(b).localeCompare(String(a));
}

export class NotificationRanker {
  constructor(capacity = 10, weights = DEFAULT_WEIGHTS) {
    this.capacity = capacity;
    this.weights = { ...DEFAULT_WEIGHTS, ...(weights || {}) };
    // Min-heap keeps the smallest (worst) item at top so we can evict it when full
    this.heap = new MinHeap((a, b) => {
      // compare by weight desc, then timestamp desc -> for min-heap invert logic
      if (a.weight !== b.weight) return a.weight - b.weight; // smaller weight is "smaller"
      if (a.ts !== b.ts) return a.ts - b.ts; // older timestamp is "smaller"
      return compareIdsAscending(a.id, b.id);
    });
    this.map = new Map(); // id -> item (for potential future removal)
  }

  _getWeight(type) {
    return this.weights[String(type || '').toLowerCase()] || 0;
  }

  add(notification) {
    if (!notification || notification.unread === false) return;
    const ts = typeof notification.timestamp === 'number'
      ? notification.timestamp
      : Date.parse(notification.timestamp || '') || 0;
    const weight = this._getWeight(notification.type);
    const item = { id: notification.id, weight, ts, notification };
    // if id exists, ignore (or update) — here we simply ignore duplicates
    if (this.map.has(item.id)) return;
    if (this.heap.size() < this.capacity) {
      this.heap.push(item);
      this.map.set(item.id, item);
    } else {
      const top = this.heap.peek();
      // if new item is "larger" (better) than top, replace
      if (this._compareItems(item, top) > 0) {
        this.heap.pop();
        this.map.delete(top.id);
        this.heap.push(item);
        this.map.set(item.id, item);
      }
    }
  }

  _compareItems(a, b) {
    // return >0 if a is better than b
    if (a.weight !== b.weight) return a.weight - b.weight;
    if (a.ts !== b.ts) return a.ts - b.ts;
    return compareIdsAscending(a.id, b.id);
  }

  topN() {
    // return items sorted by weight desc, ts desc
    const items = Array.from(this.heap.items).slice();
    items.sort((x, y) => {
      if (x.weight !== y.weight) return y.weight - x.weight;
      if (x.ts !== y.ts) return y.ts - x.ts;
      return compareIdsDescending(x.id, y.id);
    });
    return items.map(i => i.notification);
  }
}

export default NotificationRanker;
