// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { JSXElement } from "solid-js";
import "./InfoItem.css";

export default function InfoItem(props: {
  label: string;
  value: string;
  children?: JSXElement;
  focusable?: boolean;
}) {
  return (
    <dl class="info-item">
      <dt class="info-label">{props.label}</dt>
      {props.children ? (
        <dd class="info-children">{props.children}</dd>
      ) : (
        <dd class="info-value" tabIndex={props.focusable ? 0 : undefined}>
          {props.focusable && (
            <span class="visually-hidden">{props.label}: </span>
          )}
          {props.value}
        </dd>
      )}
    </dl>
  );
}
