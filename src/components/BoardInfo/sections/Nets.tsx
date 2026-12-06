// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { createMemo, createSignal, For, Show } from "solid-js";
import arrowRight from "../../../assets/arrow-right.svg";
import type { Board, Net } from "../../../types";
import "./Info.css";
import "./Nets.css";

const PAGE_SIZE = 128;

function NetsItem(props: { name: string; value: string }) {
  return (
    <div class="info-item">
      <span class="info-label">{props.name}</span>
      <span class="info-value">{props.value}</span>
    </div>
  );
}

function Table(props: {
  title: string;
  columns: string[];
  rows: (string | number)[][];
}) {
  return (
    <Show when={props.rows.length > 0}>
      <div class="nets-table-title">
        {props.title} ({props.rows.length})
      </div>
      <table class="nets-table nets-table-nested">
        <thead>
          <tr>
            <For each={props.columns}>{(name) => <th>{name}</th>}</For>
          </tr>
        </thead>
        <tbody>
          <For each={props.rows}>
            {(row) => (
              <tr>
                <For each={row}>{(value) => <td>{value}</td>}</For>
              </tr>
            )}
          </For>
        </tbody>
      </table>
    </Show>
  );
}

function Nets(props: { net: Net }) {
  return (
    <>
      <Table
        title="Polygons"
        columns={["ID", "Type", "Layer", "Start", "Lines", "Curves"]}
        rows={props.net.polygons.map((polygon) => [
          polygon.id,
          polygon.polygonType,
          polygon.layer,
          `${polygon.x}, ${polygon.y}`,
          polygon.lines.length,
          polygon.curves.length,
        ])}
      />
      <Table
        title="Polyvoids"
        columns={["ID", "Start", "Lines", "Curves"]}
        rows={props.net.polyvoids.map((polyvoid) => [
          polyvoid.id,
          `${polyvoid.x}, ${polyvoid.y}`,
          polyvoid.lines.length,
          polyvoid.curves.length,
        ])}
      />
      <Table
        title="Polylines"
        columns={["ID", "Layer", "Width", "Start", "Lines", "Curves"]}
        rows={props.net.polylines.map((polyline) => [
          polyline.id,
          polyline.layer,
          polyline.width,
          `${polyline.x}, ${polyline.y}`,
          polyline.lines.length,
          polyline.curves.length,
        ])}
      />
    </>
  );
}

export default function NetsSection(props: { board: Board }) {
  const [isOpen, setIsOpen] = createSignal(false);
  const [search, setSearch] = createSignal("");
  const [limit, setLimit] = createSignal(PAGE_SIZE);
  const [expanded, setExpanded] = createSignal<Set<number>>(new Set());

  const nets = () => props.board.nets ?? [];
  const filteredNets = createMemo(() => {
    const query = search().trim().toLowerCase();
    return nets()
      .map((net, index) => ({ net, number: index + 1 }))
      .filter(({ net }) => net.name.toLowerCase().includes(query));
  });
  const visibleNets = () => filteredNets().slice(0, limit());

  const hasShapes = (net: Net) =>
    net.polygons.length + net.polyvoids.length + net.polylines.length > 0;

  const toggleNet = (number: number) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (!next.delete(number)) next.add(number);
      return next;
    });

  const stats = createMemo(() => {
    if (nets().length === 0) return null;

    return {
      nets: nets().length,
      pins: nets().reduce((sum, net) => (sum += net.pins.length), 0),
      vias: nets().reduce((sum, net) => (sum += net.vias.length), 0),
      segments: nets().reduce((sum, net) => (sum += net.segments.length), 0),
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
        <span class="info-title">Nets</span>
        <span class="info-hint">
          <Show when={stats()} fallback="empty">
            {(netsStats) => `${netsStats().nets} nets`}
          </Show>
        </span>
      </summary>

      <div class="info-content">
        <Show
          when={stats()}
          fallback={<p class="nets-empty">No nets defined.</p>}
        >
          {(netsStats) => (
            <>
              <div class="info-grid">
                <NetsItem name="Nets" value={String(netsStats().nets)} />
                <NetsItem name="Pins" value={String(netsStats().pins)} />
                <NetsItem name="Vias" value={String(netsStats().vias)} />
                <NetsItem
                  name="Segments"
                  value={String(netsStats().segments)}
                />
              </div>

              <input
                class="nets-search"
                type="search"
                placeholder="Search nets"
                value={search()}
                onInput={(e) => {
                  setSearch(e.currentTarget.value);
                  setLimit(PAGE_SIZE);
                }}
              />

              <div class="nets-table-wrap">
                <table class="nets-table">
                  <thead>
                    <tr>
                      <For
                        each={[
                          "",
                          "",
                          "Name",
                          "Pins",
                          "Vias",
                          "Segments",
                          "Unrouted",
                          "Arcs",
                          "Polygons",
                          "Polyvoids",
                          "Polylines",
                        ]}
                      >
                        {(name) => <th>{name}</th>}
                      </For>
                    </tr>
                  </thead>
                  <tbody>
                    <For each={visibleNets()}>
                      {({ net, number }) => (
                        <>
                          <tr
                            classList={{ "nets-row-clickable": hasShapes(net) }}
                            onClick={() => hasShapes(net) && toggleNet(number)}
                          >
                            <td>
                              <Show when={hasShapes(net)}>
                                <img
                                  src={arrowRight}
                                  alt="expand"
                                  height={10}
                                  width={10}
                                  style={{
                                    rotate: expanded().has(number)
                                      ? "90deg"
                                      : "0deg",
                                  }}
                                />
                              </Show>
                            </td>
                            <td>{number}</td>
                            <td>{net.name}</td>
                            <td>{net.pins.length}</td>
                            <td>{net.vias.length}</td>
                            <td>{net.segments.length}</td>
                            <td>{net.unroutedSegments.length}</td>
                            <td>{net.arcs.length}</td>
                            <td>{net.polygons.length}</td>
                            <td>{net.polyvoids.length}</td>
                            <td>{net.polylines.length}</td>
                          </tr>
                          <Show when={expanded().has(number)}>
                            <tr>
                              <td class="nets-details" colSpan={11}>
                                <Nets net={net} />
                              </td>
                            </tr>
                          </Show>
                        </>
                      )}
                    </For>
                  </tbody>
                </table>

                <Show when={filteredNets().length > limit()}>
                  <button
                    class="nets-more"
                    type="button"
                    onClick={() => setLimit(limit() + PAGE_SIZE)}
                  >
                    Show more ({filteredNets().length - limit()} left)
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
