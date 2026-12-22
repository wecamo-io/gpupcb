// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import {
  For,
  JSXElement,
  Show,
  createEffect,
  createSignal,
  onCleanup,
  onMount,
} from "solid-js";
import { useDragContext } from "../context/drag";
import { useSidebarContext } from "../context/sidebar";
import { TabName, useTabContext } from "../context/tab";
import { ariaShortcuts } from "../shortcuts";
import ActiveTab from "./ActiveTab";
import { ControlPanelSection } from "./ControlPanelSection";
import { FDFDSection } from "./FDFDSection";
import { FDTDSection } from "./FDTDSection";
import LoadFileSection from "./LoadFileSection";
import { ParametersSection } from "./ParametersSection";
import "./Sidebar.css";

const WIDTH_MIN = 256;

export default function Sidebar(props: {
  isOpen: boolean;
  tabs: TabName[];
  toggleSidebar: () => void;
  isRight?: boolean;
}) {
  const TABS: { name: TabName; content: JSXElement }[] = [
    { name: TabName.LoadFile, content: <LoadFileSection /> },
    { name: TabName.ControlPanel, content: <ControlPanelSection /> },
    { name: TabName.FDTD, content: <FDTDSection /> },
    { name: TabName.FDFD, content: <FDFDSection /> },
    { name: TabName.Parameters, content: <ParametersSection /> },
  ];

  const {
    leftActiveTabs,
    addLeftActiveTab,
    addRightActiveTab,
    removeLeftActiveTab,
    removeRightActiveTab,
    requestFocus,
  } = useTabContext();
  const { handleDragOverOtherSidebar } = useDragContext();
  const { isNarrow } = useSidebarContext();

  const [selectedTab, setSelectedTab] = createSignal<TabName | null>(
    leftActiveTabs()[0] ? leftActiveTabs()[0] : null,
  );
  const [sidebarWidth, setSidebarWidth] = createSignal<number>(WIDTH_MIN);
  const [isResizing, setIsResizing] = createSignal<boolean>(false);
  const [windowWidth, setWindowWidth] = createSignal(window.innerWidth);
  let sidebar!: HTMLElement;
  let toggleButton!: HTMLButtonElement;

  // calculate the maximum width on main window resize
  onMount(() => {
    const handleWindowResize = () => {
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener("resize", handleWindowResize);

    onCleanup(() => {
      window.removeEventListener("resize", handleWindowResize);
    });
  });

  // half of the current window width, kept up to date on window resize
  const maxWidth = () => windowWidth() / 2;
  const calculatedWidth = () => Math.min(sidebarWidth(), maxWidth());
  // on narrow screens
  // leave space for toggle button
  const cssWidth = () =>
    isNarrow() ? "calc(100% - 2rem)" : `${calculatedWidth()}px`;

  const selectTab = (name: TabName) => {
    setSelectedTab(name);
  };

  const closeTab = (name: TabName) => {
    props.isRight ? removeRightActiveTab(name) : removeLeftActiveTab(name);

    // closed tab takes the focus with it
    // so hand it over to the selected one
    const selected = selectedTab();

    if (selected) {
      requestFocus(selected, props.isRight ? "right" : "left");
    } else {
      toggleButton.focus();
    }
  };

  let startX = 0;
  let startWidth = 0;

  const handleResizeStart = (e: PointerEvent) => {
    e.preventDefault();

    startX = e.clientX;
    startWidth = sidebarWidth();

    setIsResizing(true);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handleResize = (e: PointerEvent) => {
    if (!isResizing()) return;

    const diff = e.clientX - startX;
    const newWidth = startWidth + (props.isRight ? -diff : diff);

    // width between 256px and half of screen size
    setSidebarWidth(Math.max(WIDTH_MIN, Math.min(maxWidth(), newWidth)));
  };

  const handleResizeEnd = () => {
    setIsResizing(false);
  };

  const handleResizeKey = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 64 : 16;
    const growKey = props.isRight ? "ArrowLeft" : "ArrowRight";
    const shrinkKey = props.isRight ? "ArrowRight" : "ArrowLeft";
    const current = calculatedWidth();

    let newWidth: number;
    switch (e.key) {
      case growKey:
        newWidth = current + step;
        break;
      case shrinkKey:
        newWidth = current - step;
        break;
      case "Home":
        newWidth = WIDTH_MIN;
        break;
      case "End":
        newWidth = maxWidth();
        break;
      default:
        return;
    }

    e.preventDefault();

    setSidebarWidth(Math.max(WIDTH_MIN, Math.min(maxWidth(), newWidth)));
  };

  // a11y shortcuts
  // Ctrl+7 / Ctrl+8 shrinks/grows the left sidebar,
  // Ctrl+Alt+7 / Ctrl+Alt+8 grows/shrinks the right one
  // hold Shift in the combination to shrink/grow it faster
  onMount(() => {
    const handleGlobalResizeKey = (e: KeyboardEvent) => {
      if (
        !(e.ctrlKey || e.metaKey) ||
        (e.code !== "Digit7" && e.code !== "Digit8") ||
        e.altKey !== !!props.isRight ||
        !props.isOpen ||
        isNarrow() // cannot resize on narrow screen
      )
        return;

      const step = e.shiftKey ? 64 : 16;
      const grow = props.isRight ? e.code === "Digit7" : e.code === "Digit8";
      const newWidth = calculatedWidth() + (grow ? step : -step);

      e.preventDefault();

      setIsResizing(true);
      setSidebarWidth(Math.max(WIDTH_MIN, Math.min(maxWidth(), newWidth)));
      requestAnimationFrame(() => setIsResizing(false));
    };

    window.addEventListener("keydown", handleGlobalResizeKey);

    onCleanup(() => {
      window.removeEventListener("keydown", handleGlobalResizeKey);
    });
  });

  const dragTab = (name: TabName, source: string) => {
    if (source === "tabs") {
      if (props.isRight) {
        addRightActiveTab(name);
      } else {
        addLeftActiveTab(name);
      }
    } else if (source === "sidebar") {
      if (props.isRight) {
        removeLeftActiveTab(name);
        addRightActiveTab(name);
      } else {
        removeRightActiveTab(name);
        addLeftActiveTab(name);
      }
    }
  };

  const handleDragOver = (
    e: DragEvent & {
      currentTarget: HTMLElement;
      target: Element;
    },
  ) => {
    e.preventDefault();
    e.currentTarget.classList.add("drag-over");

    handleDragOverOtherSidebar(
      props.isRight
        ? { left: false, right: true }
        : { left: true, right: false },
    );
  };

  const handleDragLeave = (
    e: DragEvent & {
      currentTarget: HTMLElement;
      target: Element;
    },
  ) => {
    e.currentTarget.classList.remove("drag-over");
  };

  const handleOnDrop = (
    e: DragEvent & {
      currentTarget: HTMLElement;
      target: Element;
    },
  ) => {
    e.preventDefault();
    e.currentTarget.classList.remove("drag-over");

    const data = e.dataTransfer?.getData("text/plain") as TabName;

    if (data) {
      const { name, source } = JSON.parse(data);

      dragTab(name, source);
    }
  };

  createEffect(() => {
    const selected = selectedTab();

    if (props.tabs.length === 0) {
      setSelectedTab(null);
    } else if (!selected || !props.tabs.includes(selected)) {
      setSelectedTab(props.tabs[0]);
    }
  });

  createEffect(() => {
    if (!props.isOpen && sidebar.contains(document.activeElement)) {
      toggleButton.focus();
    }
  });

  return (
    <>
      <aside
        ref={sidebar}
        class={`${props.isOpen ? "open" : "closed"} ${props.isRight ? "right" : "left"} ${isResizing() && "resizing"}`}
        style={{
          width: cssWidth(),
          left: props.isRight
            ? "auto"
            : props.isOpen
              ? "0"
              : `calc(-1 * ${cssWidth()})`,
          right: props.isRight
            ? props.isOpen
              ? "0"
              : `calc(-1 * ${cssWidth()})`
            : "auto",
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleOnDrop}
      >
        <div class="sidebar-content">
          <div class="active-tabs">
            <For each={TABS.filter((tab) => props.tabs.includes(tab.name))}>
              {(tab) => (
                <ActiveTab
                  tabName={tab.name}
                  isSelected={tab.name === selectedTab()}
                  tabs={props.tabs}
                  selectTab={selectTab}
                  closeTab={closeTab}
                  isRight={props.isRight}
                />
              )}
            </For>
          </div>

          <Show when={selectedTab()}>
            {(tab) => <>{TABS.find((t) => t.name === tab())?.content}</>}
          </Show>
        </div>

        <div
          class={`resize-handle ${props.isOpen && (props.isRight ? "right" : "left")}`}
          data-sidebar-handle={props.isRight ? "right" : "left"}
          role="separator"
          tabIndex={0}
          aria-orientation="vertical"
          aria-label={`Resize ${props.isRight ? "right" : "left"} sidebar`}
          aria-keyshortcuts={ariaShortcuts(["7", "8"], props.isRight)}
          aria-valuemin={WIDTH_MIN}
          aria-valuenow={Math.round(calculatedWidth())}
          aria-valuemax={Math.round(maxWidth())}
          aria-valuetext={`${Math.round(calculatedWidth())} pixels`}
          onKeyDown={handleResizeKey}
          onPointerDown={handleResizeStart}
          onPointerMove={handleResize}
          onPointerUp={handleResizeEnd}
          onLostPointerCapture={handleResizeEnd}
        />
      </aside>

      <button
        ref={toggleButton}
        type="button"
        class={`sidebar-toggle ${props.isRight ? "right" : "left"}`}
        aria-label={`${props.isOpen ? "Close" : "Open"} ${props.isRight ? "right" : "left"} sidebar`}
        aria-expanded={props.isOpen}
        aria-keyshortcuts={ariaShortcuts(["s"], props.isRight)}
        style={{
          left: props.isRight ? "auto" : props.isOpen ? cssWidth() : "0",
          right: props.isRight ? (props.isOpen ? cssWidth() : "0") : "auto",
          transition: isResizing()
            ? "none"
            : props.isRight
              ? "right 0.3s ease"
              : "left 0.3s ease",
        }}
        onClick={props.toggleSidebar}
      >
        {props.isRight ? (props.isOpen ? "❯" : "❮") : props.isOpen ? "❮" : "❯"}
      </button>
    </>
  );
}
