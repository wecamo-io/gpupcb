// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { type JSX, Show } from "solid-js";
import arrowRight from "../../assets/arrow-right.svg";
import "./ExpandableRow.css";

export default function ExpandableRow(props: {
  expandable: boolean;
  expanded: boolean;
  onToggle: () => void;
  colSpan: number;
  details: JSX.Element;
  children: JSX.Element;
  ariaLabel?: string;
}) {
  return (
    <>
      <tr
        class={`row ${props.expandable ? "row-clickable" : ""}`}
        aria-label={props.ariaLabel}
        tabIndex={0}
        onClick={() => props.expandable && props.onToggle()}
      >
        <td>
          <Show when={props.expandable}>
            <button
              type="button"
              class="row-toggle"
              aria-label={props.expanded ? "Hide details" : "Show details"}
              aria-expanded={props.expanded}
            >
              <img
                src={arrowRight}
                alt=""
                height={10}
                width={10}
                style={{ rotate: props.expanded ? "90deg" : "0deg" }}
              />
            </button>
          </Show>
        </td>
        {props.children}
      </tr>
      <Show when={props.expanded}>
        <tr>
          <td class="row-details" colSpan={props.colSpan}>
            {props.details}
          </td>
        </tr>
      </Show>
    </>
  );
}
