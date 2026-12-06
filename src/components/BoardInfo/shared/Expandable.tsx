// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { createSignal, type JSX } from "solid-js";
import arrowRight from "../../../assets/arrow-right.svg";
import "./Expandable.css";

export default function Expandable(props: {
  title: string;
  hint: JSX.Element;
  children: JSX.Element;
}) {
  const [isOpen, setIsOpen] = createSignal(false);

  return (
    <details
      class="info-section"
      onToggle={(e) => setIsOpen(e.currentTarget.open)}
    >
      <summary class="info-summary">
        <img
          src={arrowRight}
          alt="arrow-right"
          height={12}
          width={12}
          style={{ rotate: isOpen() ? "90deg" : "0deg" }}
        />
        <span class="info-title">{props.title}</span>
        <span class="info-hint">{props.hint}</span>
      </summary>

      <div class="info-content">{props.children}</div>
    </details>
  );
}
