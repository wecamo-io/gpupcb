// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { invoke, isTauri } from "@tauri-apps/api/core";
import { createSignal } from "solid-js";
import { set_timestep_with_wasm } from "../wasm/gpupcb";
import "./FDTDSection.css";
import InfoItem from "./shared/InfoItem";

export function FDTDSection() {
  const [timestep, setTimestep] = createSignal<number>(0);

  const handleSetTimeStep = async (
    e: InputEvent & {
      currentTarget: HTMLInputElement;
      target: HTMLInputElement;
    },
  ) => {
    const result = isTauri()
      ? await invoke<number>("set_time_step", {
          value: Number(e.target.value),
        })
      : set_timestep_with_wasm(Number(e.target.value));

    setTimestep(result);
  };

  return (
    <InfoItem label="Timestep" value={String(timestep())}>
      <input
        type="range"
        min={0}
        max={100}
        onInput={handleSetTimeStep}
        value={timestep()}
      />
      <span>{timestep()}</span>
    </InfoItem>
  );
}
