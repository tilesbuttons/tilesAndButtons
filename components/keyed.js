/**
 * @license
 * Copyright (c) 2026 Mikhail Vazhenin
 * SPDX-License-Identifier: MIT
 */

const ROWS = new WeakMap(); // parent -> Map(key -> node)

/**
 * Keeps `parent`'s children in step with `items`, one node per key, touching only what changed.
 * - `key(item)`: a unique, stable key (an id).
 * - `create(item)`: builds the node for a new key. Called once per key.
 * - `update(node, item)`: optional. Called for every kept key, so write only values that differ.
 * Nodes whose key left are removed, new keys are added, kept nodes stay in the DOM (focus, input
 * state and listeners survive) and are moved only when the order changed. Removing 1 of 1,000 items
 * is 1 DOM record. `parent` must hold only this list's nodes. Duplicate keys are not supported.
 * Returns the Map of key -> node.
 */
export function syncList(parent, items, {key, create, update}) {
  const old = ROWS.get(parent) ?? new Map();
  const rows = new Map();
  for (const item of items) {
    const k = key(item);
    let node = old.get(k);
    if (node) update?.(node, item);
    else node = create(item);
    rows.set(k, node);
  }
  for (const [k, node] of old) if (!rows.has(k)) node.remove();
  let cursor = parent.firstChild;
  for (const node of rows.values()) {
    if (node === cursor) cursor = cursor.nextSibling;
    else parent.insertBefore(node, cursor);
  }
  ROWS.set(parent, rows);
  return rows;
}
