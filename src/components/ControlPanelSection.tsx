// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { invoke, isTauri } from "@tauri-apps/api/core";
import { createMemo, createSignal, For } from "solid-js";
import { Entrypoint, useBoardContext } from "../context/board";
import { Method, useSimulationContext } from "../context/simulation";
import {
  add_simulation_entrypoint_with_wasm,
  set_grid_density_with_wasm,
  set_visualization_with_wasm,
} from "../wasm/gpupcb";
import "./ControlPanelSection.css";
import Card from "./shared/Card";
import Expandable from "./shared/Expandable";
import InfoItem from "./shared/InfoItem";
import ShowMore from "./shared/ShowMore";
import Table from "./shared/Table";
import "./shared/Table.css";

// values to match the Visualization enum in Rust backend
enum Visualization {
  PoyntingVector = "PoyntingVector",
  CurrentDensity = "CurrentDensity",
  PowerDissipation = "PowerDissipation",
}

const VISUALIZATION_LABELS: Record<Visualization, string> = {
  [Visualization.PoyntingVector]: "Poynting vector map",
  [Visualization.CurrentDensity]: "Current density",
  [Visualization.PowerDissipation]: "Power dissipation",
};
const METHODS = Object.values(Method);
const PAGE_SIZE = 128;

export function ControlPanelSection() {
  const [density, setDensity] = createSignal<number>(0);
  const [visualization, setVisualization] = createSignal<Visualization | null>(
    null,
  );
  const [search, setSearch] = createSignal("");
  const [entrypointStatus, setEntrypointStatus] = createSignal("");
  const {
    board,
    entrypoints,
    isEntrypoint,
    addSimulationEntrypoint,
    removeSimulationEntrypoint,
  } = useBoardContext();
  const { selectedMethod, handleSetSelectedMethod } = useSimulationContext();
  let searchInput!: HTMLInputElement;
  let netsList!: HTMLDivElement;

  const handleSetGridDensity = async (value: number) => {
    const result = isTauri()
      ? await invoke<number>("set_grid_density", {
          value,
        })
      : set_grid_density_with_wasm(value);

    setDensity(result);
  };

  const handleSetVisualization = async (option: Visualization) => {
    const value = visualization() === option ? null : option;

    const result = isTauri()
      ? await invoke<Visualization | null>("set_visualization", {
          value,
        })
      : (set_visualization_with_wasm(value) as Visualization | null);

    setVisualization(result);
  };

  const handleAddSimulationEntrypoint = async (
    method: Method,
    entrypoint: Entrypoint,
  ) => {
    const result = isTauri()
      ? await invoke<Entrypoint>("add_simulation_entrypoint", {
          method,
          entrypoint,
        })
      : (add_simulation_entrypoint_with_wasm(method, entrypoint) as Entrypoint);

    addSimulationEntrypoint(method, result);
  };

  const handleToggleEntrypoint = (method: Method, entrypoint: Entrypoint) => {
    const label = `${entrypoint.net} ${pinLabel(entrypoint)}`;

    if (isEntrypoint(method, entrypoint.pin)) {
      removeSimulationEntrypoint(method, entrypoint);
      setEntrypointStatus(`Removed ${label} from ${method}`);
    } else {
      handleAddSimulationEntrypoint(method, entrypoint);
      setEntrypointStatus(`Added ${label} to ${method}`);
    }
  };

  const handleRemoveChip = (
    chip: HTMLButtonElement,
    method: Method,
    entrypoint: Entrypoint,
  ) => {
    removeSimulationEntrypoint(method, entrypoint);
    setEntrypointStatus(
      `Removed ${entrypoint.net} ${pinLabel(entrypoint)} from ${method}`,
    );

    // after closing active tab focus closest sibling
    // if there are not any then focus search input
    const sibling = (chip.nextElementSibling ??
      chip.previousElementSibling) as HTMLButtonElement | null;

    (sibling ?? searchInput).focus();
  };

  const handleOnKeyDown = (
    e: KeyboardEvent,
    method: Method,
    entrypoint: Entrypoint,
  ) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();

      handleToggleEntrypoint(method, entrypoint);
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

  const showMoreNets = () => {
    pagination.showMore();

    // focus first of newly added nets after show more button unmounts
    if (pagination.remaining() === 0) {
      const firstNewIndex = pagination.visible().length;

      netsList.children[firstNewIndex]?.querySelector("summary")?.focus();
    }
  };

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
    <section class="control-panel" aria-label="Control Panel">
      <Card title="Grid Density" hint={densityHint()} disabled={!board()}>
        <div class="grid-density-options">
          <For each={["Small", "Medium", "Large"]}>
            {(option, index) => (
              <button
                type="button"
                class="panel-button grid-setting"
                aria-label={
                  `${option}, ` +
                  [index() + 1, index() + 1, index() + 1].join(" by ")
                }
                aria-pressed={density() === index() + 1}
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
      </Card>

      <Card
        title="Method"
        hint={selectedMethod() ?? "not set"}
        disabled={!board()}
      >
        <div class="panel-content">
          <div class="panel-options">
            <For each={METHODS}>
              {(method) => (
                <button
                  type="button"
                  class="panel-button"
                  aria-pressed={selectedMethod() === method}
                  onClick={() => handleSetSelectedMethod(method)}
                >
                  {method}
                </button>
              )}
            </For>
          </div>
        </div>
      </Card>

      <Card
        title="Visualization"
        hint={
          visualization() ? VISUALIZATION_LABELS[visualization()!] : "not set"
        }
        disabled={!board()}
      >
        <div class="panel-content">
          <div class="panel-options">
            <For each={Object.values(Visualization)}>
              {(option) => (
                <button
                  type="button"
                  class="panel-button"
                  aria-pressed={visualization() === option}
                  onClick={() => handleSetVisualization(option)}
                >
                  {VISUALIZATION_LABELS[option]}
                </button>
              )}
            </For>
          </div>
        </div>
      </Card>

      <Card title="Entrypoints" hint={entrypointsHint()} disabled={!board()}>
        <div class="panel-content">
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
                          aria-label={`Remove ${entrypoint.net} ${pinLabel(entrypoint)} from ${method}`}
                          onClick={(e) =>
                            handleRemoveChip(
                              e.currentTarget,
                              method,
                              entrypoint,
                            )
                          }
                        >
                          <span class="entrypoint-chip-text">
                            {entrypoint.net}: {pinLabel(entrypoint)}
                          </span>
                          <span
                            class="entrypoint-chip-close"
                            aria-hidden="true"
                          >
                            ×
                          </span>
                        </button>
                      )}
                    </For>
                  </div>
                </InfoItem>
              )}
            </For>
          </div>

          <input
            ref={searchInput}
            name="panel-search"
            type="search"
            placeholder="Search nets or components"
            aria-label="Search nets or components"
            value={search()}
            onInput={(e) => {
              setSearch(e.currentTarget.value);
              pagination.reset();
            }}
          />

          <div role="status" class="visually-hidden">
            {entrypointStatus()}
          </div>

          <div role="status" class="visually-hidden">
            {nets().length === 0
              ? "No nets match"
              : `${nets().length} ${nets().length === 1 ? "net" : "nets"} match`}
          </div>

          <div ref={netsList} class="entrypoint-nets">
            <For
              each={pagination.visible()}
              fallback={<p class="board-empty">No pins match</p>}
            >
              {(net) => {
                const pins = createPagination(() => net.pins);

                return (
                  <Expandable title={net.name} hint={`${net.pins.length} pins`}>
                    <Table
                      ariaLabel={`Pins of net ${net.name}`}
                      pagination={pins}
                    >
                      <thead>
                        <tr>
                          <th scope="col">Pin</th>
                          <For each={METHODS}>
                            {(method) => (
                              <th scope="col" class="checkbox-cell">
                                {method}
                              </th>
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
                                        aria-label={`Select ${net.name} ${pinLabel(entrypoint)} for ${method}`}
                                        checked={isEntrypoint(method, pin)}
                                        onChange={() =>
                                          handleToggleEntrypoint(
                                            method,
                                            entrypoint,
                                          )
                                        }
                                        onKeyDown={(e) =>
                                          handleOnKeyDown(e, method, entrypoint)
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
                    </Table>
                  </Expandable>
                );
              }}
            </For>
            <ShowMore
              remaining={pagination.remaining()}
              onClick={showMoreNets}
            />
          </div>
        </div>
      </Card>
    </section>
  );
}
