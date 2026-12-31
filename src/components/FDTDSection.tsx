// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { invoke, isTauri } from "@tauri-apps/api/core";
import { createSignal } from "solid-js";
import { useBoardContext } from "../context/board";
import { Method, useSimulationContext } from "../context/simulation";
import { set_timestep_with_wasm } from "../wasm/gpupcb";
import "./FDTDSection.css";
import Card from "./shared/Card";
import InfoItem from "./shared/InfoItem";

const MIN: number = 1;
const MAX: number = 100;

export function FDTDSection() {
  const [timestep, setTimestep] = createSignal<number>(0);
  const [isRunning, setIsRunning] = createSignal<boolean>(false);
  const [timestepStatus, setTimestepStatus] = createSignal<string>("");
  const { board } = useBoardContext();
  const { selectedMethod } = useSimulationContext();

  let startButton!: HTMLButtonElement;
  let stopButton!: HTMLButtonElement;

  const startSimulation = () => {
    setIsRunning(true);
    stopButton?.focus();
  };

  const stopSimulation = () => {
    setIsRunning(false);
    startButton?.focus();
  };

  const isDisabled = (): boolean =>
    !board() || selectedMethod() !== Method.FDTD;

  const hint = (): string => {
    if (!board()) return "No board";

    if (selectedMethod() !== Method.FDTD) return "Select FDTD method";

    return isRunning() ? "Simulation running" : "Start simulation";
  };

  const forwardTimestep = async (input: HTMLInputElement) => {
    const value = Number(input.value);
    // isNan check in case user types non-number value
    const clamped = Number.isNaN(value)
      ? MIN
      : Math.min(MAX, Math.max(MIN, value));
    setTimestep(clamped);

    input.value = String(clamped);

    const result = isTauri()
      ? await invoke<number>("set_time_step", { value: clamped })
      : set_timestep_with_wasm(clamped);

    setTimestep(result);
    setTimestepStatus(`Timestep ${result} Δt`);
  };

  return (
    <section
      class={`fdtd-panel ${isDisabled() ? "no-board" : ""}`}
      aria-label="FDTD simulation"
    >
      <Card title="FDTD Simulation Runner" hint={hint()}>
        <div class="simulation-runner">
          <button
            type="button"
            class="runner-button"
            aria-label="Stop simulation"
            ref={stopButton}
            onClick={stopSimulation}
            disabled={isDisabled() || !isRunning()}
          >
            X
          </button>
          <button
            type="button"
            class="runner-button"
            aria-label="Start simulation"
            ref={startButton}
            onClick={startSimulation}
            disabled={isDisabled() || isRunning()}
          >
            ▶
          </button>
        </div>

        <div role="status" class="visually-hidden">
          {isRunning() ? "Simulation running" : "Simulation stopped"}
        </div>

        <div role="status" class="visually-hidden">
          {timestepStatus()}
        </div>

        <InfoItem label="Timestep" value="">
          <div class="fdtd-value-setting">
            <input
              type="number"
              name="timestep-number"
              aria-label="Timestep"
              min={MIN}
              max={MAX}
              onInput={(e) => setTimestep(Number(e.target.value))}
              onBlur={(e) => forwardTimestep(e.currentTarget)}
              onKeyDown={(e) => {
                if (e.key === "Enter") forwardTimestep(e.currentTarget);
              }}
              value={timestep()}
              disabled={isDisabled()}
            />
            <div class="fdtd-range-values">
              <span>{MIN} &Delta;t</span>
              <span>{MAX} &Delta;t</span>
            </div>
            <input
              type="range"
              name="timestep-range"
              aria-label="Timestep"
              min={MIN}
              max={MAX}
              onInput={(e) => forwardTimestep(e.currentTarget)}
              value={timestep()}
              disabled={isDisabled()}
            />
          </div>
        </InfoItem>
      </Card>
    </section>
  );
}
