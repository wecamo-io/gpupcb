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
  pagination?: Pagination<T>;
}) {
  return (
    <>
      <div class="board-table-wrap">
        <table
          class={`board-table ${props.tableClass ? props.tableClass : ""}`}
        >
          {props.children}
        </table>
      </div>
      <Show when={props.pagination}>
        {(pagination) => (
          <ShowMore
            remaining={pagination().remaining()}
            onClick={pagination().showMore}
          />
        )}
      </Show>
    </>
  );
}
