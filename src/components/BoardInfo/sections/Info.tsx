// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { createSignal } from "solid-js";
import arrowRight from "../../../assets/arrow-right.svg";
import { Board } from "../../../types";
import "./Info.css";

function InfoItem(props: { label: string; value: string }) {
  return (
    <div class="info-item">
      <span class="info-label">{props.label}</span>
      <span class="info-value">{props.value}</span>
    </div>
  );
}

export default function InfoSection(props: { board: Board }) {
  const [isOpen, setIsOpen] = createSignal<boolean>(false);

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
        <span class="info-title">Info</span>
        <span class="info-hint">
          V{props.board.version} · {props.board.units}
        </span>
      </summary>
      <div class="info-content">
        <div class="info-grid">
          <InfoItem label="HyperLynx version" value={props.board.version} />
          <InfoItem label="Units" value={props.board.units} />
        </div>
      </div>
    </details>
  );
}
