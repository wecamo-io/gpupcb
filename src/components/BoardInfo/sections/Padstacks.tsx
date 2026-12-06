// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { createMemo, createSignal, For, Show } from "solid-js";
import arrowRight from "../../../assets/arrow-right.svg";
import type { Board, Padstack } from "../../../types";
import "./Info.css";
import "./Padstacks.css";

const PAGE_SIZE = 128;

function PadstacksItem(props: { name: string; value: string }) {
  return (
    <div class="info-item">
      <span class="info-label">{props.name}</span>
      <span class="info-value">{props.value}</span>
    </div>
  );
}

function Pads(props: { padstack: Padstack }) {
  return (
    <table class="padstacks-table padstacks-table-nested">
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
  const [limit, setLimit] = createSignal(PAGE_SIZE);
  const [expanded, setExpanded] = createSignal<Set<number>>(new Set());

  const padstacks = () => props.board.padstacks ?? [];
  const visiblePadstacks = () => padstacks().slice(0, limit());

  const togglePadstack = (number: number) =>
    setExpanded((prev) => {
      const next = new Set(prev);

      if (!next.delete(number)) next.add(number);

      return next;
    });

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
          fallback={<p class="padstacks-empty">No padstacks defined.</p>}
        >
          {(padstacksStats) => (
            <>
              <div class="info-grid">
                <PadstacksItem
                  name="Padstacks"
                  value={String(padstacksStats().padstacks)}
                />
                <PadstacksItem
                  name="Pads"
                  value={String(padstacksStats().pads)}
                />
              </div>

              <div class="padstacks-table-wrap">
                <table class="padstacks-table">
                  <thead>
                    <tr>
                      <For each={["", "ID", "Drill", "Pads"]}>
                        {(name) => <th>{name}</th>}
                      </For>
                    </tr>
                  </thead>
                  <tbody>
                    <For each={visiblePadstacks()}>
                      {(padstack) => (
                        <>
                          <tr
                            classList={{
                              "padstacks-row-clickable":
                                padstack.pads.length > 0,
                            }}
                            onClick={() =>
                              padstack.pads.length > 0 &&
                              togglePadstack(padstack.id)
                            }
                          >
                            <td>
                              <Show when={padstack.pads.length > 0}>
                                <img
                                  src={arrowRight}
                                  alt="expand"
                                  height={10}
                                  width={10}
                                  style={{
                                    rotate: expanded().has(padstack.id)
                                      ? "90deg"
                                      : "0deg",
                                  }}
                                />
                              </Show>
                            </td>
                            <td>{padstack.id}</td>
                            <td>{padstack.drill}</td>
                            <td>{padstack.pads.length}</td>
                          </tr>
                          <Show when={expanded().has(padstack.id)}>
                            <tr>
                              <td class="padstacks-details" colSpan={4}>
                                <Pads padstack={padstack} />
                              </td>
                            </tr>
                          </Show>
                        </>
                      )}
                    </For>
                  </tbody>
                </table>

                <Show when={padstacks().length > limit()}>
                  <button
                    class="padstacks-more"
                    type="button"
                    onClick={() => setLimit(limit() + PAGE_SIZE)}
                  >
                    Show more ({padstacks().length - limit()} left)
                  </button>
                </Show>
              </div>
            </>
          )}
        </Show>
      </div>
    </details>
  );
}
