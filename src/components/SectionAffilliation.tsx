// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { TabName, useTabContext } from "../context/tab";
import "./SectionAffilliation.css";

type Affilliation = "left" | "right" | "both" | null;

export default function SectionAffilliation(props: {
  name: TabName;
  affilliation: Affilliation;
}) {
  const { addLeftActiveTab, addRightActiveTab } = useTabContext();

  return (
    <div
      class={`affilliations ${props.affilliation ? props.affilliation : ""}`}
    >
      <button
        class="affilliation left"
        onClick={(e) => {
          e.stopPropagation();
          addLeftActiveTab(props.name);
        }}
      ></button>
      <button
        class="affilliation right"
        onClick={(e) => {
          e.stopPropagation();
          addRightActiveTab(props.name);
        }}
      ></button>
    </div>
  );
}
