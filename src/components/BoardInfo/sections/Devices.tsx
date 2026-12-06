// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { createMemo, createSignal, For, Show } from "solid-js";
import arrowRight from "../../../assets/arrow-right.svg";
import type { Board } from "../../../types";
import "./Info.css";
import "./Devices.css";

const PAGE_SIZE = 128;

function DevicesItem(props: { name: string; value: string }) {
  return (
    <div class="info-item">
      <span class="info-label">{props.name}</span>
      <span class="info-value">{props.value}</span>
    </div>
  );
}

export default function DevicesSection(props: { board: Board }) {
  const [isOpen, setIsOpen] = createSignal(false);
  const [search, setSearch] = createSignal("");
  const [limit, setLimit] = createSignal(PAGE_SIZE);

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
  const visibleDevices = () => filteredDevices().slice(0, limit());

  const stats = createMemo(() => {
    if (devices().length === 0) return null;

    return {
      devices: devices().length,
      layers: new Set(devices().map((device) => device.layer)).size,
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
        <span class="info-title">Devices</span>
        <span class="info-hint">
          <Show when={stats()} fallback="empty">
            {(devicesStats) => `${devicesStats().devices} devices`}
          </Show>
        </span>
      </summary>

      <div class="info-content">
        <Show
          when={stats()}
          fallback={<p class="devices-empty">No devices defined.</p>}
        >
          {(devicesStats) => (
            <>
              <div class="info-grid">
                <DevicesItem
                  name="Devices"
                  value={String(devicesStats().devices)}
                />
                <DevicesItem
                  name="Layers"
                  value={String(devicesStats().layers)}
                />
              </div>

              <input
                class="devices-search"
                type="search"
                placeholder="Search devices"
                value={search()}
                onInput={(e) => {
                  setSearch(e.currentTarget.value);
                  setLimit(PAGE_SIZE);
                }}
              />

              <div class="devices-table-wrap">
                <table class="devices-table">
                  <thead>
                    <tr>
                      <For each={["", "Reference", "Layer"]}>
                        {(name) => <th>{name}</th>}
                      </For>
                    </tr>
                  </thead>
                  <tbody>
                    <For each={visibleDevices()}>
                      {({ device, number }) => (
                        <tr>
                          <td>{number}</td>
                          <td>{device.reference}</td>
                          <td>{device.layer}</td>
                        </tr>
                      )}
                    </For>
                  </tbody>
                </table>

                <Show when={filteredDevices().length > limit()}>
                  <button
                    class="devices-more"
                    type="button"
                    onClick={() => setLimit(limit() + PAGE_SIZE)}
                  >
                    Show more ({filteredDevices().length - limit()} left)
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
