// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { invoke, isTauri } from "@tauri-apps/api/core";
import { createSignal } from "solid-js";
import { useBoardContext } from "../context/board";
import { Method, useSimulationContext } from "../context/simulation";
import { set_frequency_with_wasm } from "../wasm/gpupcb";
import "./FDFDSection.css";
import Card from "./shared/Card";
import InfoItem from "./shared/InfoItem";

const MIN: number = 1;
const MAX: number = 100;

export function FDFDSection() {
  const [frequency, setFrequency] = createSignal<number>(0);
  const [isRunning, setIsRunning] = createSignal<boolean>(false);
  const [frequencyStatus, setFrequencyStatus] = createSignal<string>("");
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
    !board() || selectedMethod() !== Method.FDFD;

  const hint = (): string => {
    if (!board()) return "No board";

    if (selectedMethod() !== Method.FDFD) return "Select FDFD method";

    return isRunning() ? "Simulation running" : "Start simulation";
  };

  const forwardFrequency = async (input: HTMLInputElement) => {
    const value = Number(input.value);
    // isNan check in case user types non-number value
    const clamped = Number.isNaN(value)
      ? MIN
      : Math.min(MAX, Math.max(MIN, value));
    setFrequency(clamped);

    input.value = String(clamped);

    const result = isTauri()
      ? await invoke<number>("set_frequency", { value: clamped })
      : set_frequency_with_wasm(clamped);

    setFrequency(result);
    setFrequencyStatus(`Frequency ${result} Hz`);
  };

  return (
    <section
      class={`fdfd-panel ${isDisabled() ? "no-board" : ""}`}
      aria-label="FDFD simulation"
    >
      <Card title="FDFD Simulation Runner" hint={hint()}>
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
          {frequencyStatus()}
        </div>

        <InfoItem label="Frequency" value="">
          <div class="fdfd-value-setting">
            <input
              type="number"
              name="frequency-number"
              aria-label="Frequency"
              min={MIN}
              max={MAX}
              onInput={(e) => setFrequency(Number(e.target.value))}
              onBlur={(e) => forwardFrequency(e.currentTarget)}
              onKeyDown={(e) => {
                if (e.key === "Enter") forwardFrequency(e.currentTarget);
              }}
              value={frequency()}
              disabled={isDisabled()}
            />
            <div class="fdfd-range-values">
              <span>{MIN} Hz</span>
              <span>{MAX} Hz</span>
            </div>
            <input
              type="range"
              name="frequency-range"
              aria-label="Frequency"
              min={MIN}
              max={MAX}
              onInput={(e) => forwardFrequency(e.currentTarget)}
              value={frequency()}
              disabled={isDisabled()}
            />
          </div>
        </InfoItem>
      </Card>
    </section>
  );
}
