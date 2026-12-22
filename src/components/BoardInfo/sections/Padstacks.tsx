// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { createMemo, For, Show } from "solid-js";
import type { Board, Pad, Padstack } from "../../../types";
import Expandable from "../../shared/Expandable";
import ExpandableRow from "../../shared/ExpandableRow";
import { createExpansion } from "../../shared/expansion";
import InfoItem from "../../shared/InfoItem";
import { createPagination } from "../../shared/pagination";
import Table from "../../shared/Table";
import "./Padstacks.css";

function Pads(props: { padstack: Padstack }) {
  const speakablePad = (pad: Pad): string =>
    [
      `layer ${pad.layer}`,
      `shape ${pad.shape}`,
      `size X ${pad.sizeX}`,
      `size Y ${pad.sizeY}`,
      `angle ${pad.angle}`,
    ].join(", ");

  return (
    <div
      class="board-table-wrap"
      role="region"
      tabIndex={0}
      aria-label={`Pads of padstack ${props.padstack.id}`}
    >
      <table class="board-table board-table-nested">
        <caption class="visually-hidden">
          Pads of padstack {props.padstack.id}
        </caption>
        <thead>
          <tr>
            <For each={["Layer", "Shape", "Size X", "Size Y", "Angle"]}>
              {(name) => <th scope="col">{name}</th>}
            </For>
          </tr>
        </thead>
        <tbody>
          <For each={props.padstack.pads}>
            {(pad) => (
              <tr
                class="padstacks-table-row"
                aria-label={speakablePad(pad)}
                tabIndex={0}
              >
                <td>{pad.layer}</td>
                <td>{pad.shape}</td>
                <td>{pad.sizeX}</td>
                <td>{pad.sizeY}</td>
                <td>{pad.angle}</td>
              </tr>
            )}
          </For>
        </tbody>
      </table>
    </div>
  );
}

export default function PadstacksSection(props: { board: Board }) {
  const expansion = createExpansion();

  const padstacks = () => props.board.padstacks ?? [];
  const pagination = createPagination(padstacks);

  const fmtPlural = (count: number, pluralName: string): string =>
    `${count} ${count === 1 ? pluralName.slice(0, -1) : pluralName}`;

  const speakablePadstack = (padstack: Padstack): string =>
    [
      `Padstack ${padstack.id}`,
      `drill ${padstack.drill}`,
      fmtPlural(padstack.pads.length, "pads"),
    ].join(", ");

  const stats = createMemo(() => {
    if (padstacks().length === 0) return null;

    return {
      padstacks: padstacks().length,
      pads: padstacks().reduce(
        (sum, padstack) => sum + padstack.pads.length,
        0,
      ),
    };
  });

  return (
    <Expandable
      title="Padstacks"
      hint={
        <Show when={stats()} fallback="empty">
          {(padstacksStats) => `${padstacksStats().padstacks} padstacks`}
        </Show>
      }
    >
      <Show
        when={stats()}
        fallback={<p class="board-empty">No padstacks defined.</p>}
      >
        {(padstacksStats) => (
          <>
            <div class="info-grid">
              <InfoItem
                label="Padstacks"
                value={String(padstacksStats().padstacks)}
                focusable
              />
              <InfoItem
                label="Pads"
                value={String(padstacksStats().pads)}
                focusable
              />
            </div>

            <Table ariaLabel="Padstacks" pagination={pagination}>
              <thead>
                <tr>
                  <For each={["", "ID", "Drill", "Pads"]}>
                    {(name) => (
                      <th scope="col">
                        {name || <span class="visually-hidden">Expand</span>}
                      </th>
                    )}
                  </For>
                </tr>
              </thead>
              <tbody>
                <For each={pagination.visible()}>
                  {(padstack) => (
                    <ExpandableRow
                      expandable={padstack.pads.length > 0}
                      expanded={expansion.isExpanded(padstack.id)}
                      onToggle={() => expansion.toggle(padstack.id)}
                      colSpan={4}
                      details={<Pads padstack={padstack} />}
                      ariaLabel={speakablePadstack(padstack)}
                    >
                      <td>{padstack.id}</td>
                      <td>{padstack.drill}</td>
                      <td>{padstack.pads.length}</td>
                    </ExpandableRow>
                  )}
                </For>
              </tbody>
            </Table>
          </>
        )}
      </Show>
    </Expandable>
  );
}
