// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { invoke, isTauri } from "@tauri-apps/api/core";
import { createSignal } from "solid-js";
import { set_timestep_with_wasm } from "../wasm/gpupcb";
import "./FDTDSection.css";

export function FDTDSection() {
  const [timestep, setTimestep] = createSignal<number>(0);

  const handleSetTimeStep = async () => {
    const result = isTauri()
      ? await invoke<number>("set_time_step", {
          value: 1,
        })
      : set_timestep_with_wasm(2);

    setTimestep(result);
  };

  return (
    <section>
      <h2>FDTD</h2>
    </section>
  );
}
