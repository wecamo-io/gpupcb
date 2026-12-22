// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { createContext, createSignal, ParentProps, useContext } from "solid-js";

export type Sidebar = "left" | "right";

export enum TabName {
  LoadFile = "Load File",
  ControlPanel = "Control Panel",
  FDTD = "FDTD",
  FDFD = "FDFD",
  Parameters = "Parameters",
}

export const makeTabContext = () => {
  const [leftActiveTabs, setLeftActiveTabs] = createSignal<TabName[]>([
    TabName.LoadFile,
  ]);
  const [rightActiveTabs, setRightActiveTabs] = createSignal<TabName[]>([]);

  const addLeftActiveTab = (name: TabName) => {
    if (!leftActiveTabs().includes(name)) {
      setLeftActiveTabs((prev) => [...prev, name]);
    }
  };

  const removeLeftActiveTab = (name: TabName) => {
    setLeftActiveTabs((prev) => prev.filter((tab) => tab !== name));
  };

  const addRightActiveTab = (name: TabName) => {
    if (!rightActiveTabs().includes(name)) {
      setRightActiveTabs((prev) => [...prev, name]);
    }
  };

  const removeRightActiveTab = (name: TabName) => {
    setRightActiveTabs((prev) => prev.filter((tab) => tab !== name));
  };

  // focus the tab added to one of the sidebars
  const [focusRequest, setFocusRequest] = createSignal<{
    name: TabName;
    side: Sidebar;
  } | null>(null);

  const requestFocus = (name: TabName, side: Sidebar) => {
    setFocusRequest({ name, side });
  };

  const clearFocusRequest = () => setFocusRequest(null);

  return {
    leftActiveTabs,
    rightActiveTabs,
    addLeftActiveTab,
    removeLeftActiveTab,
    addRightActiveTab,
    removeRightActiveTab,
    focusRequest,
    requestFocus,
    clearFocusRequest,
  };
};

type TabContextType = ReturnType<typeof makeTabContext>;

export const TabContext = createContext<TabContextType>();

export function TabContextProvider(props: ParentProps) {
  const context = makeTabContext();

  return (
    <TabContext.Provider value={context}>{props.children}</TabContext.Provider>
  );
}

export function useTabContext() {
  const context = useContext(TabContext);

  if (!context) {
    throw new Error("useTabContext should be called inside TabContextProvider");
  }

  return context;
}
