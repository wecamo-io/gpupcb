// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { createSignal, type JSX, Show } from "solid-js";
import arrowRight from "../../assets/arrow-right.svg";
import "./Expandable.css";

export default function Expandable(props: {
  title: string;
  hint: JSX.Element;
  children: JSX.Element;
}) {
  const [isOpen, setIsOpen] = createSignal<boolean>(false);
  const [hasOpened, setHasOpened] = createSignal<boolean>(false);

  return (
    <details
      class="info-section"
      onToggle={(e) => {
        setIsOpen(e.currentTarget.open);

        if (e.currentTarget.open) setHasOpened(true);
      }}
    >
      <summary class="info-summary">
        <img
          src={arrowRight}
          alt=""
          height={12}
          width={12}
          style={{ rotate: isOpen() ? "90deg" : "0deg" }}
        />
        <h3 class="info-title">{props.title}</h3>
        <span class="info-hint">{props.hint}</span>
      </summary>

      <div class="info-content">
        <Show when={hasOpened()}>{props.children}</Show>
      </div>
    </details>
  );
}
