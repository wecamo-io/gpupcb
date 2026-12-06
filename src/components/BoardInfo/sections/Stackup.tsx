// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { createMemo, createSignal, For, Show } from "solid-js";
import arrowRight from "../../../assets/arrow-right.svg";
import type { Board, Layer } from "../../../types";
import "./Info.css";
import "./Stackup.css";

function StackupItem(props: { name: string; value: string }) {
  return (
    <div class="info-item">
      <span class="info-label">{props.name}</span>
      <span class="info-value">{props.value}</span>
    </div>
  );
}

export default function StackupSection(props: { board: Board }) {
  const [isOpen, setIsOpen] = createSignal(false);

  const stackup = () => props.board.stackup ?? [];
  const fmt = (n: number) => n.toFixed(4);
  const unit = () => (props.board.units === "metric" ? "mm" : "in");

  const getLayerKind = (layer: Layer) => Object.keys(layer.layerType)[0];

  const getMaterial = (layer: Layer) =>
    typeof layer.material === "string" ? layer.material : "Unknown material";

  const getProperties = (layer: Layer) => {
    const type = layer.layerType;

    if ("dielectric" in type) {
      return `ε ${type.dielectric.dielectricConstant}`;
    } else if ("signal" in type) {
      return `ρ ${type.signal.resistivity}, plating ${type.signal.platingThickness}`;
    } else {
      return `ρ ${type.plane.resistivity}`;
    }
  };

  const stats = createMemo(() => {
    if (stackup().length === 0) return null;

    return {
      layers: stackup().length,
      signal: stackup().filter((layer) => getLayerKind(layer) === "signal")
        .length,
      plane: stackup().filter((layer) => getLayerKind(layer) === "plane")
        .length,
      dielectric: stackup().filter(
        (layer) => getLayerKind(layer) === "dielectric",
      ).length,
      thickness: stackup().reduce((sum, layer) => sum + layer.thickness, 0),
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
        <span class="info-title">Stackup</span>
        <span class="info-hint">
          <Show when={stats()} fallback="empty">
            {(stackupStats) =>
              `${stackupStats().layers} layers · ${fmt(stackupStats().thickness)} ${unit()}`
            }
          </Show>
        </span>
      </summary>

      <div class="info-content">
        <Show
          when={stats()}
          fallback={<p class="stackup-empty">No stackup defined.</p>}
        >
          {(stackupStats) => (
            <>
              <div class="info-grid">
                <StackupItem
                  name="Layers"
                  value={String(stackupStats().layers)}
                />
                <StackupItem
                  name="Signal"
                  value={String(stackupStats().signal)}
                />
                <StackupItem
                  name="Plane"
                  value={String(stackupStats().plane)}
                />
                <StackupItem
                  name="Dielectric"
                  value={String(stackupStats().dielectric)}
                />
                <StackupItem
                  name="Total thickness"
                  value={`${fmt(stackupStats().thickness)} ${unit()}`}
                />
              </div>

              <div class="stackup-preview">
                <For each={stackup()}>
                  {(layer) => (
                    <div
                      class={`stackup-bar stackup-bar-${getLayerKind(layer)}`}
                    >
                      <span>{layer.layerName}</span>
                      <span>
                        {fmt(layer.thickness)} {unit()}
                      </span>
                    </div>
                  )}
                </For>
              </div>

              <div class="stackup-table-wrap">
                <table class="stackup-table">
                  <tr>
                    <For
                      each={[
                        "",
                        "Name",
                        "Type",
                        "Material",
                        "Thickness",
                        "Properties",
                      ]}
                    >
                      {(name) => <th>{name}</th>}
                    </For>
                  </tr>

                  <For each={stackup()}>
                    {(layer, index) => (
                      <tr>
                        <td>{index() + 1}</td>
                        <td>{layer.layerName}</td>
                        <td class="stackup-kind">{getLayerKind(layer)}</td>
                        <td>{getMaterial(layer)}</td>
                        <td>
                          {fmt(layer.thickness)} {unit()}
                        </td>
                        <td>{getProperties(layer)}</td>
                      </tr>
                    )}
                  </For>
                </table>
              </div>
            </>
          )}
        </Show>
      </div>
    </details>
  );
}
