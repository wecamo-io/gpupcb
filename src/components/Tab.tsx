// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { useDragContext } from "../context/drag";
import { useSidebarContext } from "../context/sidebar";
import { TabName, useTabContext } from "../context/tab";
import SectionAffilliation from "./SectionAffilliation";
import "./Tab.css";

export type Affilliation = "left" | "right" | "both" | null;

export default function Tab(props: { name: TabName }) {
  const { leftActiveTabs, rightActiveTabs, addLeftActiveTab } = useTabContext();
  const { handleDragStart, handleDragEnd } = useDragContext();
  const { setIsLeftSidebarOpen } = useSidebarContext();

  const getAffilliation = (): Affilliation => {
    switch (true) {
      case leftActiveTabs().includes(props.name) &&
        rightActiveTabs().includes(props.name):
        return "both";

      case leftActiveTabs().includes(props.name):
        return "left";

      case rightActiveTabs().includes(props.name):
        return "right";

      default:
        return null;
    }
  };

  return (
    <button
      class="tab"
      onClick={() => {
        addLeftActiveTab(props.name);
        setIsLeftSidebarOpen(true);
      }}
      draggable={true}
      onDragStart={(e) => handleDragStart(e, props.name, "tabs")}
      onDragEnd={handleDragEnd}
    >
      <SectionAffilliation name={props.name} affilliation={getAffilliation()} />
      <span>{props.name}</span>
    </button>
  );
}
