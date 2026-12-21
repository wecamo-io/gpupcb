// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { useSidebarContext } from "../context/sidebar";
import { TabName, useTabContext } from "../context/tab";
import { ariaShortcuts, TAB_SHORTCUTS } from "../shortcuts";
import "./SectionAffilliation.css";
import { Affilliation } from "./Tab";

export default function SectionAffilliation(props: {
  name: TabName;
  affilliation: Affilliation;
}) {
  const { addLeftActiveTab, addRightActiveTab, requestFocus } = useTabContext();
  const { setIsLeftSidebarOpen, setIsRightSidebarOpen } = useSidebarContext();

  const addToLeftSidebar = (e: MouseEvent) => {
    e.stopPropagation();

    addLeftActiveTab(props.name);
    setIsLeftSidebarOpen(true);
    requestFocus(props.name, "left");
  };

  const addToRightSidebar = (e: MouseEvent) => {
    e.stopPropagation();

    addRightActiveTab(props.name);
    setIsRightSidebarOpen(true);
    requestFocus(props.name, "right");
  };

  return (
    <div
      class={`affilliations ${props.affilliation ? props.affilliation : ""}`}
    >
      <button
        type="button"
        class="affilliation left"
        aria-label={`Add ${props.name} to the left sidebar`}
        aria-keyshortcuts={ariaShortcuts([TAB_SHORTCUTS[props.name]])}
        onClick={addToLeftSidebar}
      ></button>
      <button
        type="button"
        class="affilliation right"
        aria-label={`Add ${props.name} to the right sidebar`}
        aria-keyshortcuts={ariaShortcuts([TAB_SHORTCUTS[props.name]], true)}
        onClick={addToRightSidebar}
      ></button>
    </div>
  );
}
