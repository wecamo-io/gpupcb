// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import x from "../assets/x.svg";
import { useDragContext } from "../context/drag";
import { TabName } from "../context/tab";
import "./ActiveTab.css";

export default function ActiveTab(props: {
  tabName: TabName;
  isSelected: boolean;
  tabs: TabName[];
  selectTab: (name: TabName) => void;
  closeTab: (name: TabName) => void;
  isRight?: boolean;
}) {
  const { handleDragStart, handleDragEnd } = useDragContext();

  const handleCloseActiveTab = (e: MouseEvent) => {
    e.stopPropagation();
    props.closeTab(props.tabName);

    if (props.isSelected) props.selectTab(props.tabs[0]);
  };

  return (
    <div
      class={`active-tab ${props.isSelected ? "open" : "closed"}`}
      onClick={() => props.selectTab(props.tabName)}
      title={props.tabName}
      draggable={true}
      onDragStart={(e) => handleDragStart(e, props.tabName, "sidebar")}
      onDragEnd={handleDragEnd}
    >
      <button
        class="close-active-tab"
        aria-label={`Close ${props.tabName} in ${props.isRight ? "right" : "left"} sidebar.`}
        onClick={(e) => handleCloseActiveTab(e)}
      >
        <img src={x} alt="Close" width={12} height={12} />
      </button>
      <span>{props.tabName}</span>
    </div>
  );
}
