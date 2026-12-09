// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { invoke, isTauri } from "@tauri-apps/api/core";
import { createSignal } from "solid-js";
import { set_timestep_with_wasm } from "../wasm/gpupcb";
import "./FDTDSection.css";
import Card from "./shared/Card";

const MIN: number = 1;
const MAX: number = 100;

export function FDTDSection() {
  const [timestep, setTimestep] = createSignal<number>(0);

  const handleSetTimeStep = async (
    e: InputEvent & {
      currentTarget: HTMLInputElement;
      target: HTMLInputElement;
    },
  ) => {
    const value: number = Number(e.target.value);

    if (value > MAX) setTimestep(MAX);
    else if (value < MIN) setTimestep(MIN);

    const result = isTauri()
      ? await invoke<number>("set_time_step", {
          value: Number(e.target.value),
        })
      : set_timestep_with_wasm(Number(e.target.value));

    setTimestep(result);
  };

  return (
    <section id="fdtd-panel">
      <Card title="Timestep" hint="">
        <div class="fdtd-value-setting">
          <input
            type="number"
            id="timestep-number"
            min={MIN}
            max={MAX}
            onInput={handleSetTimeStep}
            value={timestep()}
          />
          <div class="fdtd-range-values">
            <span>{MIN} &Delta;t</span>
            <span>{MAX} &Delta;t</span>
          </div>
          <input
            type="range"
            id="timestep-range"
            min={MIN}
            max={MAX}
            onInput={handleSetTimeStep}
            value={timestep()}
          />
        </div>
      </Card>
    </section>
  );
}
