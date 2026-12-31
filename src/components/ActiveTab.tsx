// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { createEffect } from "solid-js";
import x from "../assets/x.svg";
import { useDragContext } from "../context/drag";
import { TabName, useTabContext } from "../context/tab";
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
  const { focusRequest, clearFocusRequest } = useTabContext();
  let openButton!: HTMLButtonElement;

  // focus on the freshly added tab
  createEffect(() => {
    const side = props.isRight ? "right" : "left";
    const request = focusRequest();

    if (request && request.name === props.tabName && request.side === side) {
      props.selectTab(props.tabName);
      openButton.focus({ preventScroll: true });
      clearFocusRequest();
    }
  });

  const handleCloseActiveTab = (e: MouseEvent) => {
    e.stopPropagation();
    props.closeTab(props.tabName);

    if (props.isSelected) props.selectTab(props.tabs[0]);
  };

  const handleOnKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();

      props.selectTab(props.tabName);
    }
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
        type="button"
        class="close-active-tab"
        aria-label={`Close ${props.tabName} in ${props.isRight ? "right" : "left"} sidebar`}
        onClick={(e) => handleCloseActiveTab(e)}
      >
        <img src={x} alt="Close" width={12} height={12} />
      </button>
      <button
        ref={openButton}
        type="button"
        class="open-active-tab"
        aria-label={`${props.tabName} in ${props.isRight ? "right" : "left"} sidebar`}
        aria-current={props.isSelected ? "true" : undefined}
        onClick={() => props.selectTab(props.tabName)}
        onKeyDown={handleOnKeyDown}
      >
        {props.tabName}
      </button>
    </div>
  );
}
