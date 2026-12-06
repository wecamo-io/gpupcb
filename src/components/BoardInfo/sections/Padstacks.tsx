// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { createMemo, createSignal, For, Show } from "solid-js";
import arrowRight from "../../../assets/arrow-right.svg";
import type { Board, Padstack } from "../../../types";
import ExpandableRow from "../shared/ExpandableRow";
import { createExpansion } from "../shared/expansion";
import InfoItem from "../shared/InfoItem";
import { createPagination } from "../shared/pagination";
import ShowMore from "../shared/ShowMore";
import "../shared/Table.css";
import "./Info.css";
import "./Padstacks.css";

function Pads(props: { padstack: Padstack }) {
  return (
    <table class="board-table board-table-nested">
      <thead>
        <tr>
          <For each={["Layer", "Shape", "Size X", "Size Y", "Angle"]}>
            {(name) => <th>{name}</th>}
          </For>
        </tr>
      </thead>
      <tbody>
        <For each={props.padstack.pads}>
          {(pad) => (
            <tr>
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
  );
}

export default function PadstacksSection(props: { board: Board }) {
  const [isOpen, setIsOpen] = createSignal(false);
  const expansion = createExpansion();

  const padstacks = () => props.board.padstacks ?? [];
  const pagination = createPagination(padstacks);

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
    <details
      class="info-section"
      onToggle={(e) => setIsOpen(e.currentTarget.open)}
    >
      <summary class="info-summary">
        <img
          src={arrowRight}
          alt="arrow-right"
          height={12}
          width={12}
          style={{ rotate: isOpen() ? "90deg" : "0deg" }}
        />
        <span class="info-title">Padstacks</span>
        <span class="info-hint">
          <Show when={stats()} fallback="empty">
            {(padstacksStats) => `${padstacksStats().padstacks} padstacks`}
          </Show>
        </span>
      </summary>

      <div class="info-content">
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
                />
                <InfoItem label="Pads" value={String(padstacksStats().pads)} />
              </div>

              <div class="board-table-wrap">
                <table class="board-table">
                  <thead>
                    <tr>
                      <For each={["", "ID", "Drill", "Pads"]}>
                        {(name) => <th>{name}</th>}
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
                        >
                          <td>{padstack.id}</td>
                          <td>{padstack.drill}</td>
                          <td>{padstack.pads.length}</td>
                        </ExpandableRow>
                      )}
                    </For>
                  </tbody>
                </table>

                <ShowMore
                  remaining={pagination.remaining()}
                  onClick={pagination.showMore}
                />
              </div>
            </>
          )}
        </Show>
      </div>
    </details>
  );
}
