// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { JSXElement } from "solid-js";
import "./InfoItem.css";

export default function InfoItem(props: {
  label: string;
  value: string;
  children?: JSXElement;
}) {
  return (
    <div class="info-item">
      <span class="info-label">{props.label}</span>
      {props.children || <span class="info-value">{props.value}</span>}
    </div>
  );
}
