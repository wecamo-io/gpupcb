// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { invoke, isTauri } from "@tauri-apps/api/core";
import { createMemo, createSignal, For, JSXElement, Show } from "solid-js";
import { Entrypoint, Method, useBoardContext } from "../context/board";
import { set_grid_density_with_wasm } from "../wasm/gpupcb";
import "./ControlPanelSection.css";
import Expandable from "./shared/Expandable";
import InfoItem from "./shared/InfoItem";
import ShowMore from "./shared/ShowMore";
import "./shared/Table.css";

enum Visualization {
  PoyntingVector = "Poynting vector map",
  CurrentDensity = "Current density",
  PowerDissipation = "Power dissipation",
}

const PAGE_SIZE = 128;
const METHODS = Object.values(Method);

function PanelCard(props: {
  title: string;
  hint: string;
  children?: JSXElement;
}) {
  return (
    <div class="panel-card">
      <div class="panel-summary">
        <span class="panel-title">{props.title}</span>
        <span class="panel-hint">{props.hint}</span>
      </div>
      {props.children}
    </div>
  );
}

export function ControlPanelSection() {
  const [density, setDensity] = createSignal<number>(0);
  const [visualization, setVisualization] = createSignal<Visualization | null>(
    null,
  );
  const [search, setSearch] = createSignal("");
  const { board, entrypoints, isEntrypoint, toggleEntrypoint } =
    useBoardContext();

  const handleSetGridDensity = async (value: number) => {
    const result = isTauri()
      ? await invoke<number>("set_grid_density", {
          value,
        })
      : set_grid_density_with_wasm(value);

    setDensity(result);
  };

  const handleSetVisualization = (visualization: Visualization) =>
    setVisualization((prev) => (prev === visualization ? null : visualization));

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

  const entrypointsHint = (): string =>
    board()
      ? METHODS.map(
          (method) => `${entrypoints()[method].length} ${method}`,
        ).join(" · ")
      : "no board";

  const densityHint = (): string =>
    density() === 0
      ? "no board"
      : [density(), density(), density()].join(" × ");

  return (
    <section id="control-panel">
      <PanelCard title="Grid density" hint={densityHint()}>
        <InfoItem label="Density" value="" />
        <div class="grid-density-options">
          <For each={["Small", "Medium", "Large"]}>
            {(option, index) => (
              <button
                class="panel-button grid-setting"
                onClick={() => handleSetGridDensity(index() + 1)}
              >
                <span>{option} </span>
                <span class="grid-values">
                  {[index() + 1, index() + 1, index() + 1].join(" × ")}
                </span>
              </button>
            )}
          </For>
        </div>
      </PanelCard>

      <PanelCard title="Visualization" hint={visualization() ?? "not set"}>
        <div class="panel-content">
          <div class="panel-options">
            <For each={Object.values(Visualization)}>
              {(option) => (
                <button
                  type="button"
                  class="panel-button"
                  onClick={() => handleSetVisualization(option)}
                >
                  {option}
                </button>
              )}
            </For>
          </div>
        </div>
      </PanelCard>

      <PanelCard title="Entrypoints" hint={entrypointsHint()}>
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
                  <InfoItem
                    label={`${method} · ${entrypoints()[method].length}`}
                    value=""
                  >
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
                  </InfoItem>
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
                  const pins = createPagination(() => net.pins);

                  return (
                    <Expandable
                      title={net.name}
                      hint={`${net.pins.length} pins`}
                    >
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
                                            checked={isEntrypoint(method, pin)}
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
      </PanelCard>
    </section>
  );
}
