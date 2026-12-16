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
          {(stackupStats) =>
            `${stackupStats().layers} layers · ${fmt(stackupStats().thickness)} ${unit()}`
          }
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
              <InfoItem label="Layers" value={String(stackupStats().layers)} />
              <InfoItem label="Signal" value={String(stackupStats().signal)} />
              <InfoItem label="Plane" value={String(stackupStats().plane)} />
              <InfoItem
                label="Dielectric"
                value={String(stackupStats().dielectric)}
              />
              <InfoItem
                label="Total thickness"
                value={`${fmt(stackupStats().thickness)} ${unit()}`}
              />
            </div>

            <div class="stackup-preview">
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

            <Table
              tableClass="stackup-table"
              ariaLabel="Stackup layers"
            >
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
                    {(name) => <th scope="col">{name}</th>}
                  </For>
                </tr>
              </thead>

              <tbody>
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
              </tbody>
            </Table>
          </>
        )}
      </Show>
    </Expandable>
  );
}
