// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import {
  createContext,
  createEffect,
  createSignal,
  on,
  onCleanup,
  onMount,
  ParentProps,
  useContext,
} from "solid-js";

// keep in sync with media in App.css
const NARROW_SCREEN = "(max-width: 36rem)";

export const makeSidebarContext = () => {
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = createSignal<boolean>(true);
  const [isRightSidebarOpen, setIsRightSidebarOpen] =
    createSignal<boolean>(false);

  const toggleLeftSidebar = () => {
    setIsLeftSidebarOpen((prev) => !prev);
  };

  const toggleRightSidebar = () => {
    setIsRightSidebarOpen((prev) => !prev);
  };

  // when screen is narrow and cannot fit 2 sidebars at once
  // keep only one opened and close the other one

  const narrowScreen = window.matchMedia(NARROW_SCREEN);
  const [isNarrow, setIsNarrow] = createSignal<boolean>(narrowScreen.matches);

  onMount(() => {
    const handleNarrowChange = (e: MediaQueryListEvent) => {
      setIsNarrow(e.matches);
    };

    narrowScreen.addEventListener("change", handleNarrowChange);

    onCleanup(() => {
      narrowScreen.removeEventListener("change", handleNarrowChange);
    });
  });

  // close current sidebar when opening other one

  createEffect(
    on([isNarrow, isLeftSidebarOpen], ([narrow, isOpen]) => {
      if (narrow && isOpen) setIsRightSidebarOpen(false);
    }),
  );

  createEffect(
    on(isRightSidebarOpen, (isOpen) => {
      if (isNarrow() && isOpen) setIsLeftSidebarOpen(false);
    }),
  );

  return {
    isNarrow,
    isLeftSidebarOpen,
    setIsLeftSidebarOpen,
    isRightSidebarOpen,
    setIsRightSidebarOpen,
    toggleLeftSidebar,
    toggleRightSidebar,
  };
};

type SidebarContextType = ReturnType<typeof makeSidebarContext>;
export const SidebarContext = createContext<SidebarContextType>();

export function SidebarContextProvider(props: ParentProps) {
  const context = makeSidebarContext();

  return (
    <SidebarContext.Provider value={context}>
      {props.children}
    </SidebarContext.Provider>
  );
}

export function useSidebarContext() {
  const context = useContext(SidebarContext);

  if (!context) {
    throw new Error(
      "useSidebarContext should be called inside SidebarContextProvider",
    );
  }

  return context;
}
