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
}) {
  return (
    <div class={`panel-card ${props.class}`}>
      <div class="panel-summary">
        <span class="panel-title">{props.title}</span>
        <span class="panel-hint">{props.hint}</span>
      </div>
      {props.children}
    </div>
  );
}
