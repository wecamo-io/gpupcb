// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { createMemo, createSignal, For, Show } from "solid-js";
import type { Board, Net } from "../../../types";
import Expandable from "../../shared/Expandable";
import ExpandableRow from "../../shared/ExpandableRow";
import { createExpansion } from "../../shared/expansion";
import InfoItem from "../../shared/InfoItem";
import { createPagination } from "../../shared/pagination";
import Table from "../../shared/Table.tsx";
import "./Nets.css";

function NetsTable(props: {
  title: string;
  columns: string[];
  rows: (string | number)[][];
}) {
  return (
    <Show when={props.rows.length > 0}>
      <div class="nets-table-title">
        {props.title} ({props.rows.length})
      </div>
      <div
        class="board-table-wrap"
        role="region"
        tabIndex={0}
        aria-label={props.title}
      >
        <table class="board-table board-table-nested">
          <caption class="visually-hidden">{props.title}</caption>
          <thead>
            <tr>
              <For each={props.columns}>
                {(name) => <th scope="col">{name}</th>}
              </For>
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
      </div>
    </Show>
  );
}

function Nets(props: { net: Net }) {
  return (
    <>
      <NetsTable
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
      <NetsTable
        title="Polyvoids"
        columns={["ID", "Start", "Lines", "Curves"]}
        rows={props.net.polyvoids.map((polyvoid) => [
          polyvoid.id,
          `${polyvoid.x}, ${polyvoid.y}`,
          polyvoid.lines.length,
          polyvoid.curves.length,
        ])}
      />
      <NetsTable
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
  const [search, setSearch] = createSignal("");
  const expansion = createExpansion();

  const nets = () => props.board.nets ?? [];
  const filteredNets = createMemo(() => {
    const query = search().trim().toLowerCase();
    return nets()
      .map((net, index) => ({ net, number: index + 1 }))
      .filter(({ net }) => net.name.toLowerCase().includes(query));
  });
  const pagination = createPagination(filteredNets);

  const hasShapes = (net: Net) =>
    net.polygons.length + net.polyvoids.length + net.polylines.length > 0;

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
    <Expandable
      title="Nets"
      hint={
        <Show when={stats()} fallback="empty">
          {(netsStats) => `${netsStats().nets} nets`}
        </Show>
      }
    >
      <Show
        when={stats()}
        fallback={<p class="board-empty">No nets defined.</p>}
      >
        {(netsStats) => (
          <>
            <div class="info-grid">
              <InfoItem label="Nets" value={String(netsStats().nets)} />
              <InfoItem label="Pins" value={String(netsStats().pins)} />
              <InfoItem label="Vias" value={String(netsStats().vias)} />
              <InfoItem label="Segments" value={String(netsStats().segments)} />
            </div>

            <input
              name="nets-search"
              type="search"
              placeholder="Search nets"
              aria-label="Search nets"
              value={search()}
              onInput={(e) => {
                setSearch(e.currentTarget.value);
                pagination.reset();
              }}
            />

            <div role="status" class="visually-hidden">
              {`${filteredNets().length} ${filteredNets().length === 1 ? "net" : "nets"} found`}
            </div>

            <Table ariaLabel="Nets" pagination={pagination}>
              <thead>
                <tr>
                  <For
                    each={[
                      "",
                      "#",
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
                    {(name) => <th scope="col">{name || <span class="visually-hidden">Expand</span>}</th>}
                  </For>
                </tr>
              </thead>
              <tbody>
                <For each={pagination.visible()}>
                  {({ net, number }) => (
                    <ExpandableRow
                      expandable={hasShapes(net)}
                      expanded={expansion.isExpanded(number)}
                      onToggle={() => expansion.toggle(number)}
                      colSpan={11}
                      details={<Nets net={net} />}
                    >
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
