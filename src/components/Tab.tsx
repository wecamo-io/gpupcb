// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { createUniqueId } from "solid-js";
import { useDragContext } from "../context/drag";
import { useSidebarContext } from "../context/sidebar";
import { type Sidebar, TabName, useTabContext } from "../context/tab";
import { ariaShortcuts, TAB_SHORTCUTS } from "../shortcuts";
import SectionAffilliation from "./SectionAffilliation";
import "./Tab.css";

const DESCRIPTIONS: Record<TabName, string> = {
  [TabName.LoadFile]: "Open it to load your Hyperlynx file",
  [TabName.ControlPanel]:
    "Open it to set grid density, choose simulation method, select visualization map or select simulation's entrypoint",
  [TabName.FDTD]:
    "Open it to run Finite-Difference Time Domain and set its timestep parameter",
  [TabName.FDFD]:
    "Open it to run Finite-Difference Frequency Domain and set its frequency parameter",
  [TabName.Parameters]:
    "Open it to see engineering parameters that are available after successful run of either FDTD or FDFD simulations",
};

export type Affilliation = Sidebar | "both" | null;

export default function Tab(props: { name: TabName }) {
  const { leftActiveTabs, rightActiveTabs, addLeftActiveTab, requestFocus } =
    useTabContext();
  const { handleDragStart, handleDragEnd } = useDragContext();
  const { setIsLeftSidebarOpen } = useSidebarContext();

  const descriptionId = createUniqueId();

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

  const addToLeftSidebar = () => {
    addLeftActiveTab(props.name);
    setIsLeftSidebarOpen(true);
    requestFocus(props.name, "left");
  };

  return (
    <div
      class="tab"
      draggable={true}
      onDragStart={(e) => handleDragStart(e, props.name, "tabs")}
      onDragEnd={handleDragEnd}
    >
      <SectionAffilliation name={props.name} affilliation={getAffilliation()} />
      <button
        type="button"
        class="tab-open"
        aria-describedby={descriptionId}
        aria-keyshortcuts={ariaShortcuts([TAB_SHORTCUTS[props.name]])}
        onClick={addToLeftSidebar}
      >
        {props.name}
      </button>

      <span id={descriptionId} class="visually-hidden">
        {DESCRIPTIONS[props.name]}
      </span>
    </div>
  );
}
