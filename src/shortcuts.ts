// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { TabName } from "./context/tab";

export const TAB_SHORTCUTS: Record<TabName, string> = {
  [TabName.LoadFile]: "1",
  [TabName.ControlPanel]: "2",
  [TabName.FDTD]: "3",
  [TabName.FDFD]: "4",
  [TabName.Parameters]: "5",
};

export const getTabName = (code: string): TabName | undefined => {
  return Object.entries(TAB_SHORTCUTS).find(
    (entry) => entry[1] === code.replace("Digit", ""),
  )?.[0] as TabName | undefined;
};

export const ariaShortcuts = (keys: string[], isRight?: boolean): string => {
  const modifiers = isRight ? ["Control+Alt", "Meta+Alt"] : ["Control", "Meta"];

  return keys
    .flatMap((key) => modifiers.map((modifier) => `${modifier}+${key}`))
    .join(" ");
};
