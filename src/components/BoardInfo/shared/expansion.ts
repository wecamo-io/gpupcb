// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { createSignal } from "solid-js";

export function createExpansion() {
  const [expanded, setExpanded] = createSignal<Set<number>>(new Set());

  return {
    isExpanded: (key: number) => expanded().has(key),
    toggle: (key: number) =>
      setExpanded((prev) => {
        const next = new Set(prev);
        if (!next.delete(key)) next.add(key);
        return next;
      }),
  };
}
