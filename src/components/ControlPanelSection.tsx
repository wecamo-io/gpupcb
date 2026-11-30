// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { invoke, isTauri } from "@tauri-apps/api/core";
import { createSignal } from "solid-js";
import { set_grid_density_with_wasm } from "../wasm/gpupcb";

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
    <section>
      <h2>ControlPanel</h2>
      <button id="grid-density-button" onClick={handleSetGridDensity}>
        Click to test communication
      </button>
      <div>{density()}</div>
      <div>{message()}</div>
    </section>
  );
}
