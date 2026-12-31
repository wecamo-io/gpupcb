// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { invoke, isTauri } from "@tauri-apps/api/core";
import { createEffect, For, onCleanup, onMount, Show } from "solid-js";
import "./App.css";
import logo from "./assets/logo.svg";
import ErrorDisplay from "./components/ErrorDisplay";
import RendererCanvas from "./components/RendererCanvas";
import Sidebar from "./components/Sidebar";
import Tab from "./components/Tab";
import { useDragContext } from "./context/drag";
import { useSidebarContext } from "./context/sidebar";
import {
  type Sidebar as SidebarSide,
  TabName,
  useTabContext,
} from "./context/tab";
import { getTabName } from "./shortcuts";

function App() {
  const {
    leftActiveTabs,
    rightActiveTabs,
    addLeftActiveTab,
    addRightActiveTab,
    requestFocus,
  } = useTabContext();
  const {
    isNarrow,
    isLeftSidebarOpen,
    isRightSidebarOpen,
    setIsLeftSidebarOpen,
    setIsRightSidebarOpen,
    toggleLeftSidebar,
    toggleRightSidebar,
  } = useSidebarContext();
  const {
    isDragging,
    previousSidebarStates,
    setPreviousSidebarStates,
    isDraggingOverOtherSidebar,
    setIsDraggingOverOtherSidebar,
  } = useDragContext();

  // link opening version for Desktop
  const handleWebsiteClick = async (e: MouseEvent) => {
    if (!isTauri()) return;

    e.preventDefault();

    try {
      await invoke("open_website");
    } catch (_giterror) {}
  };

  createEffect(() => {
    if (isDragging()) {
      if (previousSidebarStates() === null) {
        setPreviousSidebarStates({
          left: isLeftSidebarOpen(),
          right: isRightSidebarOpen(),
        });

        setIsDraggingOverOtherSidebar({
          left: false,
          right: false,
        });
      }

      // both sidebars do not fit on narrow screens
      if (!isNarrow()) {
        setIsLeftSidebarOpen(true);
        setIsRightSidebarOpen(true);
      }
    } else {
      const previous = previousSidebarStates();

      if (previous !== null) {
        const over = isDraggingOverOtherSidebar();

        setIsLeftSidebarOpen(previous.left || over.left);
        setIsRightSidebarOpen(previous.right || over.right);

        setPreviousSidebarStates(null);
        setIsDraggingOverOtherSidebar({
          left: false,
          right: false,
        });
      }
    }
  });

  // a11y shortcuts
  // Ctrl+1-5 opens a tab in the left sidebar,
  // Ctrl+Alt+1-5 opens it in the right one
  // Ctrl+s toggles left sidebar
  // Ctrl+Alt+s toggles right sidebar
  onMount(() => {
    const openTab = (name: TabName, side: SidebarSide) => {
      if (side === "left") {
        addLeftActiveTab(name);
        setIsLeftSidebarOpen(true);
      } else {
        addRightActiveTab(name);
        setIsRightSidebarOpen(true);
      }

      requestFocus(name, side);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const modifierPressed = e.ctrlKey || e.metaKey;
      if (!modifierPressed) return;

      const name: TabName | undefined = getTabName(e.code);
      const isToggle = e.code === "KeyS";

      if ((!name && !isToggle) || e.repeat) return;

      e.preventDefault();

      if (name) {
        openTab(name, e.altKey ? "right" : "left");
      } else {
        e.altKey ? toggleRightSidebar() : toggleLeftSidebar();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    onCleanup(() => {
      window.removeEventListener("keydown", handleKeyDown);
    });
  });

  return (
    <div class="container">
      <header>
        <h1>
          <img src={logo} alt="GPUPCB" />
        </h1>
        <div class="tabs">
          <For each={Object.values(TabName)}>
            {(name) => <Tab name={name} />}
          </For>
        </div>
      </header>
      <main class={isTauri() ? "native" : ""}>
        <Show when={!isTauri()}>
          <RendererCanvas />
        </Show>
        <Sidebar
          isOpen={isLeftSidebarOpen()}
          tabs={leftActiveTabs()}
          toggleSidebar={toggleLeftSidebar}
        />
        <ErrorDisplay />
        <Sidebar
          isOpen={isRightSidebarOpen()}
          tabs={rightActiveTabs()}
          toggleSidebar={toggleRightSidebar}
          isRight={true}
        />
      </main>
      <footer>
        <span>{new Date().getFullYear()} GPUPCB by&nbsp;</span>
        <a
          href="https://www.wecamo.io/"
          target="_blank"
          onClick={handleWebsiteClick}
        >
          Wecamo
        </a>
      </footer>
    </div>
  );
}

export default App;
