// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { createSignal } from "solid-js";

export interface Pagination<T> {
  visible: () => T[];
  remaining: () => number;
  showMore: () => number;
  reset: () => 128;
}

const PAGE_SIZE = 128;

export function createPagination<T>(items: () => T[]): Pagination<T> {
  const [limit, setLimit] = createSignal(PAGE_SIZE);

  return {
    visible: () => items().slice(0, limit()),
    remaining: () => Math.max(items().length - limit(), 0),
    showMore: () => setLimit((prev) => prev + PAGE_SIZE),
    reset: () => setLimit(PAGE_SIZE),
  };
}
