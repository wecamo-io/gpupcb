// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { JSXElement } from "solid-js";
import "./InfoItem.css";

export default function InfoItem(props: {
  label: string;
  value: string;
  speakableLabel?: string;
  children?: JSXElement;
  focusable?: boolean;
}) {
  // screen readers read symbols as letters
  const speakableValue = (text: string): string => {
    if (text === "---") return "not available";

    return text
      .replace(/\u03A9/g, " ohms")
      .replace(/\bdB\b/g, "decibels")
      .replace(/\bps\b/g, "picoseconds")
      .replace(/(\d) mm\b/g, "$1 millimeters")
      .replace(/(\d) in\b/g, "$1 inches");
  };

  return (
    <dl class="info-item">
      <dt class="info-label" aria-label={props.speakableLabel}>
        {props.label}
      </dt>
      {props.children ? (
        <dd class="info-children">{props.children}</dd>
      ) : props.focusable ? (
        <dd
          class="info-value"
          tabIndex={0}
          aria-label={`${props.speakableLabel ?? props.label}: ${speakableValue(props.value)}`}
        >
          {props.value}
        </dd>
      ) : (
        <dd class="info-value">{props.value}</dd>
      )}
    </dl>
  );
}
