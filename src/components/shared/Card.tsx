// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { createUniqueId, JSXElement } from "solid-js";
import "./Card.css";

export default function Card(props: {
  title: string;
  hint: string;
  speakableTitle?: string;
  children?: JSXElement;
  class?: string;
  disabled?: boolean;
  focusable?: boolean;
}) {
  const titleId = createUniqueId();

  return (
    <section
      class={`panel-card ${props.class ?? ""} ${props.disabled ? "board-empty" : ""}`}
      aria-labelledby={titleId}
      tabIndex={props.focusable ? 0 : undefined}
      inert={props.disabled}
    >
      <div class="panel-summary">
        <h3 class="panel-title" id={titleId} aria-label={props.speakableTitle}>
          {props.title}
        </h3>
        <span class="panel-hint">{props.hint}</span>
      </div>
      {props.children}
    </section>
  );
}
