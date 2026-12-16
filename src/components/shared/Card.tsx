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
        <span class="panel-title">{props.title}</span>
        <span class="panel-hint">{props.hint}</span>
      </div>
      {props.children}
    </div>
  );
}
