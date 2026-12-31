// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { type Accessor, Show } from "solid-js";
import type { Board } from "../../types";
import "./BoardInfo.css";
import DevicesSection from "./sections/Devices";
import InfoSection from "./sections/Info";
import NetsSection from "./sections/Nets";
import OutlineSection from "./sections/Outline";
import PadstacksSection from "./sections/Padstacks";
import StackupSection from "./sections/Stackup";

export function BoardInfo(props: { board: Accessor<Board | null> }) {
  return (
    <Show when={props.board()}>
      {(board) => (
        <div class="board-info">
          <InfoSection board={board()} />
          <OutlineSection board={board()} />
          <StackupSection board={board()} />
          <NetsSection board={board()} />
          <DevicesSection board={board()} />
          <PadstacksSection board={board()} />
        </div>
      )}
    </Show>
  );
}
