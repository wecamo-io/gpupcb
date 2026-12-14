// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import "./SectionAffilliation.css";

type Affilliation = "left" | "right" | "both" | null;

export default function SectionAffilliation(props: {
  affilliation: Affilliation;
}) {
  return (
    <div
      class={`affilliations ${props.affilliation ? props.affilliation : ""}`}
    >
      <button class="affilliation left"></button>
      <button class="affilliation right"></button>
    </div>
  );
}
