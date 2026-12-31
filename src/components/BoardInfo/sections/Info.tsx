// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { Board } from "../../../types";
import Expandable from "../../shared/Expandable";
import InfoItem from "../../shared/InfoItem";
import "./Info.css";

export default function InfoSection(props: { board: Board }) {
  return (
    <Expandable
      title="Info"
      hint={
        <>
          V{props.board.version} · {props.board.units}
        </>
      }
    >
      <div class="info-grid">
        <InfoItem
          label="HyperLynx version"
          value={props.board.version}
          focusable
        />
        <InfoItem label="Units" value={props.board.units} focusable />
      </div>
    </Expandable>
  );
}
