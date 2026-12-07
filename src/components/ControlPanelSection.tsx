// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { invoke, isTauri } from "@tauri-apps/api/core";
import { createSignal } from "solid-js";
import { set_grid_density_with_wasm } from "../wasm/gpupcb";
import "./ControlPanelSection.css";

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
    </section>
  );
}
