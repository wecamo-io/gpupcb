// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { JSXElement, Show } from "solid-js";
import { Pagination } from "./pagination";
import ShowMore from "./ShowMore";
import "./Table.css";

export default function Table<T>(props: {
  children: JSXElement;
  tableClass?: string;
  ariaLabel?: string;
  pagination?: Pagination<T>;
}) {
  let wrapRef!: HTMLDivElement;

  const showMore = (pagination: Pagination<T>) => {
    pagination.showMore();

    // button unmounts after nothing else if left in remaining
    // so focus its table parent back
    if (pagination.remaining() === 0) wrapRef?.focus();
  };

  return (
    <>
      <div
        ref={(el) => (wrapRef = el)}
        class="board-table-wrap"
        role="region"
        tabIndex={0}
        aria-label={props.ariaLabel}
      >
        <table
          class={`board-table ${props.tableClass ? props.tableClass : ""}`}
        >
          <Show when={props.ariaLabel}>
            <caption class="visually-hidden">{props.ariaLabel}</caption>
          </Show>
          {props.children}
        </table>
      </div>
      <Show when={props.pagination}>
        {(pagination) => (
          <ShowMore
            remaining={pagination().remaining()}
            onClick={() => showMore(pagination())}
          />
        )}
      </Show>
    </>
  );
}
