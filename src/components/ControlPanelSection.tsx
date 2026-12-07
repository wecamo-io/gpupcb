// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { invoke, isTauri } from "@tauri-apps/api/core";
import { createMemo, createSignal, For, type JSX, Show } from "solid-js";
import arrowRight from "../assets/arrow-right.svg";
import { Entrypoint, Method, useBoardContext } from "../context/board";
import { set_grid_density_with_wasm } from "../wasm/gpupcb";
import "./ControlPanelSection.css";

enum Visualization {
  PoyntingVector = "Poynting vector map",
  CurrentDensity = "Current density",
  PowerDissipation = "Power dissipation",
}

const PAGE_SIZE = 128;
const METHODS = Object.values(Method);

function ShowMore(props: { remaining: number; onClick: () => void }) {
  return (
    <Show when={props.remaining > 0}>
      <button class="show-more" type="button" onClick={() => props.onClick()}>
        Show more ({props.remaining} left)
      </button>
    </Show>
  );
}

function Expandable(props: {
  title: string;
  hint?: JSX.Element;
  onOpen?: () => void;
  children: JSX.Element;
}) {
  const [isOpen, setIsOpen] = createSignal(false);

  return (
    <details
      class="panel-card"
      onToggle={(e) => {
        setIsOpen(e.currentTarget.open);
        if (e.currentTarget.open) props.onOpen?.();
      }}
    >
      <summary class="panel-summary">
        <img
          src={arrowRight}
          alt="arrow-right"
          height={12}
          width={12}
          style={{ rotate: isOpen() ? "90deg" : "0deg" }}
        />
        <span class="panel-title">{props.title}</span>
        <span class="panel-hint">{props.hint}</span>
      </summary>
      <div class="panel-content">{props.children}</div>
    </details>
  );
}

function InfoItem(props: { label: string; value: string }) {
  return (
    <div class="info-item">
      <span class="info-label">{props.label}</span>
      <span class="info-value">{props.value}</span>
    </div>
  );
}

export function ControlPanelSection() {
  const [density, setDensity] = createSignal<number>(0);
  const [message, setMessage] = createSignal<string>("");
  const [visualization, setVisualization] = createSignal<Visualization | null>(
    null,
  );
  const [search, setSearch] = createSignal("");
  const { board, entrypoints, isEntrypoint, toggleEntrypoint } =
    useBoardContext();

  const handleSetGridDensity = async () => {
    if (isTauri()) {
      const result = await invoke<number>("set_grid_density", {
        value: 1,
      });

      setDensity(result);
      setMessage("Communication via Tauri IPC works");
    } else {
      const result = set_grid_density_with_wasm(2);

      setDensity(result);
      setMessage("Communication via WASM works");
    }
  };

  const nets = createMemo(() => {
    const matches = (text: string): boolean =>
      text.toLowerCase().includes(query);

    const query = search().trim().toLowerCase();

    return (board()?.nets ?? []).flatMap((net) => {
      const pins = matches(net.name)
        ? net.pins
        : net.pins.filter((pin) => matches(pin.componentReference));

      return pins.length > 0 ? [{ ...net, pins }] : [];
    });
  });

  const createPagination = <T,>(items: () => T[]) => {
    const [limit, setLimit] = createSignal(PAGE_SIZE);

    return {
      visible: () => items().slice(0, limit()),
      remaining: () => Math.max(items().length - limit(), 0),
      showMore: () => setLimit((prev) => prev + PAGE_SIZE),
      reset: () => setLimit(PAGE_SIZE),
    };
  };

  const pagination = createPagination(nets);

  const pinLabel = ({ pin }: Entrypoint): string =>
    `${pin.componentReference} (${pin.x}, ${pin.y})`;

  const entrypointsHint = (): string => {
    if (board()) {
      return METHODS.map(
        (method) => `${entrypoints()[method].length} ${method}`,
      ).join(" · ");
    } else {
      return "no board";
    }
  };

  return (
    <section id="control-panel">
      <div class="panel-card">
        <div class="panel-summary">
          <span class="panel-title">Grid density</span>
          <span class="panel-hint">{message() || "not set"}</span>
        </div>
        <div class="info-grid">
          <InfoItem label="Density" value={String(density())} />
        </div>
        <button
          type="button"
          class="panel-button"
          onClick={handleSetGridDensity}
        >
          Click to test communication
        </button>
      </div>

      <div class="panel-card">
        <div class="panel-summary">
          <span class="panel-title">Visualization</span>
          <span class="panel-hint">{visualization() ?? "not set"}</span>
        </div>
        <div class="panel-content">
          <div class="panel-options">
            <For each={Object.values(Visualization)}>
              {(option) => (
                <button
                  type="button"
                  class="panel-button"
                  aria-pressed={visualization() === option}
                  onClick={() => setVisualization(option)}
                >
                  {option}
                </button>
              )}
            </For>
          </div>
        </div>
      </div>

      <div class="panel-card">
        <div class="panel-summary">
          <span class="panel-title">Entrypoints</span>
          <span class="panel-hint">{entrypointsHint()}</span>
        </div>
        <div class="panel-content">
          <Show
            when={board()}
            fallback={
              <p class="board-empty">
                Load a HyperLynx file to select entrypoints
              </p>
            }
          >
            <div class="info-grid">
              <For each={METHODS}>
                {(method) => (
                  <div class="info-item">
                    <span class="info-label">
                      {method} · {entrypoints()[method].length}
                    </span>
                    <div class="entrypoint-list">
                      <For
                        each={entrypoints()[method]}
                        fallback={
                          <span class="entrypoint-empty">No pins selected</span>
                        }
                      >
                        {(entrypoint) => (
                          <button
                            type="button"
                            class="entrypoint-chip"
                            title="Remove"
                            onClick={() => toggleEntrypoint(method, entrypoint)}
                          >
                            {entrypoint.net}: {pinLabel(entrypoint)} ×
                          </button>
                        )}
                      </For>
                    </div>
                  </div>
                )}
              </For>
            </div>

            <input
              class="panel-search"
              type="search"
              placeholder="Search nets or components"
              value={search()}
              onInput={(e) => {
                setSearch(e.currentTarget.value);
                pagination.reset();
              }}
            />

            <div class="entrypoint-nets">
              <For
                each={pagination.visible()}
                fallback={<p class="board-empty">No pins match</p>}
              >
                {(net) => {
                  const [opened, setOpened] = createSignal(false);
                  const pins = createPagination(() => net.pins);

                  return (
                    <Expandable
                      title={net.name}
                      hint={`${net.pins.length} pins`}
                      onOpen={() => setOpened(true)}
                    >
                      <Show when={opened()}>
                        <div class="board-table-wrap">
                          <table class="board-table">
                            <thead>
                              <tr>
                                <th>Pin</th>
                                <For each={METHODS}>
                                  {(method) => (
                                    <th class="checkbox-cell">{method}</th>
                                  )}
                                </For>
                              </tr>
                            </thead>
                            <tbody>
                              <For each={pins.visible()}>
                                {(pin) => {
                                  const entrypoint = { net: net.name, pin };

                                  return (
                                    <tr>
                                      <td>{pinLabel(entrypoint)}</td>
                                      <For each={METHODS}>
                                        {(method) => (
                                          <td class="checkbox-cell">
                                            <input
                                              class="panel-checkbox"
                                              type="checkbox"
                                              checked={isEntrypoint(
                                                method,
                                                pin,
                                              )}
                                              onChange={() =>
                                                toggleEntrypoint(
                                                  method,
                                                  entrypoint,
                                                )
                                              }
                                            />
                                          </td>
                                        )}
                                      </For>
                                    </tr>
                                  );
                                }}
                              </For>
                            </tbody>
                          </table>
                          <ShowMore
                            remaining={pins.remaining()}
                            onClick={pins.showMore}
                          />
                        </div>
                      </Show>
                    </Expandable>
                  );
                }}
              </For>
              <ShowMore
                remaining={pagination.remaining()}
                onClick={pagination.showMore}
              />
            </div>
          </Show>
        </div>
      </div>
    </section>
  );
}
