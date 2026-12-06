// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { type Accessor, createSignal, For, type JSX, Show } from "solid-js";
import type { Board, Device, Pad, Padstack } from "../../types";
import "./BoardInfo.css";
import InfoSection from "./sections/Info";
import NetsSection from "./sections/Nets";
import OutlineSection from "./sections/Outline";
import StackupSection from "./sections/Stackup";

const PAGE = 200;

// helpers

function show(v: unknown): string {
  if (v === null || v === undefined) return "—";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}

// one line in form of key: value
function Row(props: { f: Record<string, unknown> }) {
  return (
    <div>
      {Object.entries(props.f)
        .map(([k, v]) => `${k}: ${show(v)}`)
        .join("  ·  ")}
    </div>
  );
}

function Section(props: { title: string; children: JSX.Element }) {
  const [opened, setOpened] = createSignal(false);
  return (
    <details onToggle={(e) => e.currentTarget.open && setOpened(true)}>
      <summary>{props.title}</summary>
      <Show when={opened()}>
        <div style={{ "padding-left": "1rem" }}>{props.children}</div>
      </Show>
    </details>
  );
}

function Group<T>(props: {
  title: string;
  items: T[] | null | undefined;
  render: (item: T) => JSX.Element;
}) {
  const [limit, setLimit] = createSignal(PAGE);
  const items = () => props.items ?? [];
  return (
    <Section title={`${props.title} (${items().length})`}>
      <For each={items().slice(0, limit())}>{(item) => props.render(item)}</For>
      <Show when={items().length > limit()}>
        <button type="button" onClick={() => setLimit((l) => l + PAGE)}>
          Show more ({items().length - limit()} left)
        </button>
      </Show>
    </Section>
  );
}

function DeviceView(d: Device) {
  return <Row f={{ reference: d.reference, layer: d.layer }} />;
}

function PadView(p: Pad) {
  return (
    <Row
      f={{
        layer: p.layer,
        shape: p.shape,
        sizeX: p.sizeX,
        sizeY: p.sizeY,
        angle: p.angle,
        type: p.type,
      }}
    />
  );
}

function PadstackView(ps: Padstack) {
  return (
    <Section title={`Padstack #${ps.id}  (drill ${show(ps.drill)})`}>
      <Row f={{ id: ps.id, drill: ps.drill }} />
      <Group title="pads" items={ps.pads} render={PadView} />
    </Section>
  );
}

export function BoardInfo(props: { board: Accessor<Board | null> }) {
  return (
    <Show when={props.board()}>
      {(board) => (
        <div id="board-info">
          <InfoSection board={board()} />
          <OutlineSection board={board()} />
          <StackupSection board={board()} />
          <NetsSection board={board()} />
          <Group title="devices" items={board().devices} render={DeviceView} />
          <Group
            title="padstacks"
            items={board().padstacks}
            render={PadstackView}
          />
        </div>
      )}
    </Show>
  );
}
