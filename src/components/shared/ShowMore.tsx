// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { Show } from "solid-js";
import "./ShowMore.css";

export default function ShowMore(props: {
  remaining: number;
  onClick: () => void;
}) {
  return (
    <Show when={props.remaining > 0}>
      <button class="show-more" type="button" onClick={() => props.onClick()}>
        Show more ({props.remaining} left)
      </button>
    </Show>
  );
}
