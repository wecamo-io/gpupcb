// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { JSXElement } from "solid-js";
import "./Card.css";

export default function Card(props: {
  title: string;
  hint: string;
  children?: JSXElement;
  class?: string;
  disabled?: boolean;
}) {
  return (
    <div
      class={`panel-card ${props.class ?? ""} ${props.disabled ? "board-empty" : ""}`}
      inert={props.disabled}
    >
      <div class="panel-summary">
        <h3 class="panel-title">{props.title}</h3>
        <span class="panel-hint">{props.hint}</span>
      </div>
      {props.children}
    </div>
  );
}
