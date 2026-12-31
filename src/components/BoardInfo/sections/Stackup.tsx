// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { createMemo, For, Show } from "solid-js";
import type { Board, Layer } from "../../../types";
import Expandable from "../../shared/Expandable";
import InfoItem from "../../shared/InfoItem";
import Table from "../../shared/Table";
import "./Stackup.css";

export default function StackupSection(props: { board: Board }) {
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

  const speakableUnit = (): string =>
    props.board.units === "metric" ? "millimeters" : "inches";

  const speakableProperties = (layer: Layer): string =>
    getProperties(layer)
      .replace("ε", "dielectric constant")
      .replace("ρ", "resistivity");

  const speakableLayer = (layer: Layer, index: number): string =>
    `Layer ${index + 1}: ${layer.layerName}, type ${getLayerKind(layer)}, material ${getMaterial(layer)}, thickness ${fmt(layer.thickness)} ${speakableUnit()}, ${speakableProperties(layer)}`;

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
    <Expandable
      title="Stackup"
      hint={
        <Show when={stats()} fallback="empty">
          {(stackupStats) => (
            <>
              <span aria-hidden="true">
                {`${stackupStats().layers} layers · ${fmt(stackupStats().thickness)} ${unit()}`}
              </span>
              <span class="visually-hidden">
                {`${stackupStats().layers} layers, ${fmt(stackupStats().thickness)} ${speakableUnit()}`}
              </span>
            </>
          )}
        </Show>
      }
    >
      <Show
        when={stats()}
        fallback={<p class="board-empty">No stackup defined.</p>}
      >
        {(stackupStats) => (
          <>
            <div class="info-grid">
              <InfoItem
                label="Layers"
                value={String(stackupStats().layers)}
                focusable
              />
              <InfoItem
                label="Signal"
                speakableLabel="Signal layers"
                value={String(stackupStats().signal)}
                focusable
              />
              <InfoItem
                label="Plane"
                speakableLabel="Plane layers"
                value={String(stackupStats().plane)}
                focusable
              />
              <InfoItem
                label="Dielectric"
                speakableLabel="Dielectric layers"
                value={String(stackupStats().dielectric)}
                focusable
              />
              <InfoItem
                label="Total thickness"
                value={`${fmt(stackupStats().thickness)} ${unit()}`}
                focusable
              />
            </div>

            <div
              class="stackup-preview"
              role="img"
              tabIndex={0}
              aria-label={`Stackup preview, top to bottom: ${stackup()
                .map(
                  (layer) =>
                    `${layer.layerName} ${fmt(layer.thickness)} ${speakableUnit()}`,
                )
                .join(", ")}`}
            >
              <For each={stackup()}>
                {(layer) => (
                  <div class={`stackup-bar stackup-bar-${getLayerKind(layer)}`}>
                    <span>{layer.layerName}</span>
                    <span>
                      {fmt(layer.thickness)} {unit()}
                    </span>
                  </div>
                )}
              </For>
            </div>

            <Table tableClass="stackup-table" ariaLabel="Stackup layers">
              <thead>
                <tr>
                  <For
                    each={[
                      "#",
                      "Name",
                      "Type",
                      "Material",
                      "Thickness",
                      "Properties",
                    ]}
                  >
                    {(name) => (
                      <th
                        scope="col"
                        aria-label={name === "#" ? "Number" : undefined}
                      >
                        {name}
                      </th>
                    )}
                  </For>
                </tr>
              </thead>

              <tbody>
                <For each={stackup()}>
                  {(layer, index) => (
                    <tr
                      tabIndex={0}
                      aria-label={speakableLayer(layer, index())}
                    >
                      <td>{index() + 1}</td>
                      <td>{layer.layerName}</td>
                      <td class="stackup-kind">{getLayerKind(layer)}</td>
                      <td>{getMaterial(layer)}</td>
                      <td
                        aria-label={`${fmt(layer.thickness)} ${speakableUnit()}`}
                      >
                        {fmt(layer.thickness)} {unit()}
                      </td>
                      <td aria-label={speakableProperties(layer)}>
                        {getProperties(layer)}
                      </td>
                    </tr>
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
