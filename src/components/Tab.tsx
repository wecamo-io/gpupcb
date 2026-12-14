// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { Show } from "solid-js";
import bothSidebars from "../assets/both.svg";
import leftSidebar from "../assets/left.svg";
import noneSidebar from "../assets/none.svg";
import rightSidebar from "../assets/right.svg";
import { useDragContext } from "../context/drag";
import { TabName, useTabContext } from "../context/tab";
import SectionAffilliation from "./SectionAffilliation";
import "./Tab.css";

function Image(props: { src: string }) {
  return <img src={props.src} alt="Sidebar affiliation" />;
}

export default function Tab(props: { name: TabName }) {
  const { leftActiveTabs, rightActiveTabs, addLeftActiveTab } = useTabContext();
  const { handleDragStart, handleDragEnd } = useDragContext();

  return (
    <button
      class="tab"
      onClick={() => addLeftActiveTab(props.name)}
      draggable={true}
      onDragStart={(e) => handleDragStart(e, props.name, "tabs")}
      onDragEnd={handleDragEnd}
    >
      <Show
        when={
          leftActiveTabs().includes(props.name) ||
          rightActiveTabs().includes(props.name)
        }
        fallback={<Image src={noneSidebar} />}
      >
        <Image
          src={
            leftActiveTabs().includes(props.name) &&
            rightActiveTabs().includes(props.name)
              ? bothSidebars
              : leftActiveTabs().includes(props.name)
                ? leftSidebar
                : rightSidebar
          }
        />
      </Show>
      <span>{props.name}</span>
      <SectionAffilliation name={props.name} affilliation={null} />
    </button>
  );
}
