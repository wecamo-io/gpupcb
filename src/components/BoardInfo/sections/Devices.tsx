// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { createMemo, createSignal, For, Show } from "solid-js";
import type { Board, Device } from "../../../types";
import Expandable from "../../shared/Expandable";
import InfoItem from "../../shared/InfoItem";
import { createPagination } from "../../shared/pagination";
import Table from "../../shared/Table";
import "./Devices.css";

export default function DevicesSection(props: { board: Board }) {
  const [search, setSearch] = createSignal("");

  const devices = () => props.board.devices ?? [];
  const filteredDevices = createMemo(() => {
    const query = search().trim().toLowerCase();
    return devices()
      .map((device, index) => ({ device, number: index + 1 }))
      .filter(
        ({ device }) =>
          device.reference.toLowerCase().includes(query) ||
          device.layer.toLowerCase().includes(query),
      );
  });
  const pagination = createPagination(filteredDevices);

  const speakableDevice = (device: Device, number: number): string => {
    return `Device ${number}: ${device.reference}, layer ${device.layer}`;
  };

  const stats = createMemo(() => {
    if (devices().length === 0) return null;

    return {
      devices: devices().length,
      layers: new Set(devices().map((device) => device.layer)).size,
    };
  });

  return (
    <Expandable
      title="Devices"
      hint={
        <Show when={stats()} fallback="empty">
          {(devicesStats) => `${devicesStats().devices} devices`}
        </Show>
      }
    >
      <Show
        when={stats()}
        fallback={<p class="board-empty">No devices defined.</p>}
      >
        {(devicesStats) => (
          <>
            <div class="info-grid">
              <InfoItem
                label="Devices"
                value={String(devicesStats().devices)}
                focusable
              />
              <InfoItem
                label="Layers"
                value={String(devicesStats().layers)}
                focusable
              />
            </div>

            <input
              name="devices-search"
              type="search"
              placeholder="Search devices"
              aria-label="Search devices"
              value={search()}
              onInput={(e) => {
                setSearch(e.currentTarget.value);
                pagination.reset();
              }}
            />

            <div role="status" class="visually-hidden">
              {`${filteredDevices().length} ${filteredDevices().length === 1 ? "device" : "devices"} found`}
            </div>

            <Table ariaLabel="Devices" pagination={pagination}>
              <thead>
                <tr>
                  <For each={["#", "Reference", "Layer"]}>
                    {(name) => <th scope="col">{name}</th>}
                  </For>
                </tr>
              </thead>
              <tbody>
                <For each={pagination.visible()}>
                  {({ device, number }) => (
                    <tr
                      class="devices-table-row"
                      aria-label={speakableDevice(device, number)}
                      tabIndex={0}
                    >
                      <td>{number}</td>
                      <td>{device.reference}</td>
                      <td>{device.layer}</td>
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
