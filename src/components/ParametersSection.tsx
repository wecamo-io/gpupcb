// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { invoke, isTauri } from "@tauri-apps/api/core";
import { createSignal } from "solid-js";
import {
  get_crosstalk_with_wasm,
  get_differential_impedance_with_wasm,
  get_effective_dielectric_constant_with_wasm,
  get_s_parameters_with_wasm,
  get_skew_with_wasm,
  get_standing_wave_ratio_with_wasm,
  get_wave_impedance_with_wasm,
} from "../wasm/gpupcb";
import "./ParametersSection.css";
import Card from "./shared/Card";
import InfoItem from "./shared/InfoItem";

interface SParameters {
  s11: [number, number];
  s21: [number, number];
  s12: [number, number];
  s22: [number, number];
}

interface SimulationResults {
  waveImpedance: number;
  differentialImpedance: number;
  effectiveDielectricConstant: number;
  crosstalk: number;
  skew: number;
  standingWaveRatio: number;
  sParameters: SParameters;
}

export function ParametersSection() {
  const [parameters, setParameters] = createSignal<SimulationResults | null>(
    null,
  );
  const [error, setError] = createSignal<string | null>(null);

  const getSimulationParameters = async (): Promise<SimulationResults> => {
    if (isTauri()) {
      const [
        waveImpedance,
        differentialImpedance,
        effectiveDielectricConstant,
        crosstalk,
        skew,
        standingWaveRatio,
        sParameters,
      ] = await Promise.all([
        invoke<number>("get_wave_impedance"),
        invoke<number>("get_differential_impedance"),
        invoke<number>("get_effective_dielectric_constant"),
        invoke<number>("get_crosstalk"),
        invoke<number>("get_skew"),
        invoke<number>("get_standing_wave_ratio"),
        invoke<SimulationResults["sParameters"]>("get_s_parameters"),
      ]);

      return {
        waveImpedance,
        differentialImpedance,
        effectiveDielectricConstant,
        crosstalk,
        skew,
        standingWaveRatio,
        sParameters,
      };
    } else {
      const [
        waveImpedance,
        differentialImpedance,
        effectiveDielectricConstant,
        crosstalk,
        skew,
        standingWaveRatio,
        sParameters,
      ] = await Promise.all([
        get_wave_impedance_with_wasm(),
        get_differential_impedance_with_wasm(),
        get_effective_dielectric_constant_with_wasm(),
        get_crosstalk_with_wasm(),
        get_skew_with_wasm(),
        get_standing_wave_ratio_with_wasm(),
        get_s_parameters_with_wasm(),
      ]);

      return {
        waveImpedance,
        differentialImpedance,
        effectiveDielectricConstant,
        crosstalk,
        skew,
        standingWaveRatio,
        sParameters,
      };
    }
  };

  async function onSimulationFinished() {
    setParameters(null);
    setError(null);

    try {
      const data = await getSimulationParameters();
      setParameters(data);
    } catch (err) {
      setError(String(err));
    }
  }

  return (
    <section class="parameters">
      <Card title="Transmission Lines" hint="">
        <InfoItem label="Wave Impedance" value=""></InfoItem>
        <InfoItem label="Differential Impedance" value=""></InfoItem>
        <InfoItem label="Effective Dielectric Constant" value=""></InfoItem>
      </Card>
      <Card title="Electromagnetic Compatibility" hint="">
        <InfoItem label="Crosstalk" value=""></InfoItem>
      </Card>
      <Card title="High Speed Signal Integrity" hint="">
        <InfoItem label="Skew" value=""></InfoItem>
        <InfoItem label="Standing Wave Ratio" value=""></InfoItem>
        <InfoItem label="S Parameters" value=""></InfoItem>
      </Card>
      <Card title="Power Integrity" hint="">
        <InfoItem label="Power-Supply Rejection Ratio" value=""></InfoItem>
      </Card>
    </section>
  );
}
