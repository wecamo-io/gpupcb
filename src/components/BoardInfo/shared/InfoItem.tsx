// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import "./InfoItem.css";

export default function InfoItem(props: { label: string; value: string }) {
  return (
    <div class="info-item">
      <span class="info-label">{props.label}</span>
      <span class="info-value">{props.value}</span>
    </div>
  );
}
