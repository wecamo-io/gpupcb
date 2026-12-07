// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { type JSX, Show } from "solid-js";
import arrowRight from "../../../assets/arrow-right.svg";
import "./ExpandableRow.css";

export default function ExpandableRow(props: {
  expandable: boolean;
  expanded: boolean;
  onToggle: () => void;
  colSpan: number;
  details: JSX.Element;
  children: JSX.Element;
}) {
  return (
    <>
      <tr
        classList={{ "row-clickable": props.expandable }}
        onClick={() => props.expandable && props.onToggle()}
      >
        <td>
          <Show when={props.expandable}>
            <img
              src={arrowRight}
              alt="expand"
              height={10}
              width={10}
              style={{ rotate: props.expanded ? "90deg" : "0deg" }}
            />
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
