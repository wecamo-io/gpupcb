// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { invoke, isTauri } from "@tauri-apps/api/core";
import { createEffect, createSignal, on } from "solid-js";
import { useBoardContext } from "../context/board";
import {
  get_crosstalk_with_wasm,
  get_differential_impedance_with_wasm,
  get_effective_dielectric_constant_with_wasm,
  get_psrr_with_wasm,
  get_s_parameters_with_wasm,
  get_skew_with_wasm,
  get_standing_wave_ratio_with_wasm,
  get_wave_impedance_with_wasm,
} from "../wasm/gpupcb";
import "./ParametersSection.css";
import Card from "./shared/Card";
import InfoItem from "./shared/InfoItem";
import Table from "./shared/Table";
import "./shared/Table.css";

type SParameter = [number, number];

interface SParameters {
  s11: SParameter;
  s21: SParameter;
  s12: SParameter;
  s22: SParameter;
}

interface SimulationResults {
  waveImpedance: number;
  differentialImpedance: number;
  effectiveDielectricConstant: number;
  crosstalk: number;
  skew: number;
  standingWaveRatio: number;
  sParameters: SParameters;
  powerSupplyRejectionRatio: number;
}

export function ParametersSection() {
  const [parameters, setParameters] = createSignal<SimulationResults | null>(
    null,
  );
  const [_error, setError] = createSignal<string | null>(null);
  const { board } = useBoardContext();

  const formatValue = (value: number | undefined, unit?: string): string => {
    if (value === undefined) return "---";

    return unit ? `${value} ${unit}` : `${value}`;
  };

  const formatComplex = (value: SParameter | undefined): string => {
    if (!value) return "---";

    const [real, imaginary] = value;
    const sign = imaginary < 0 ? "-" : "+";

    return `${real.toFixed(3)} ${sign} ${Math.abs(imaginary).toFixed(3)}i`;
  };

  const sParametersLabel = (): string => {
    const sParam = parameters()?.sParameters;

    return `S parameters: S11 ${formatComplex(sParam?.s11)}, S21 ${formatComplex(sParam?.s21)}, S12 ${formatComplex(sParam?.s12)}, S22 ${formatComplex(sParam?.s22)}`;
  };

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
        powerSupplyRejectionRatio,
      ] = await Promise.all([
        invoke<number>("get_wave_impedance"),
        invoke<number>("get_differential_impedance"),
        invoke<number>("get_effective_dielectric_constant"),
        invoke<number>("get_crosstalk"),
        invoke<number>("get_skew"),
        invoke<number>("get_standing_wave_ratio"),
        invoke<SimulationResults["sParameters"]>("get_s_parameters"),
        invoke<number>("get_psrr"),
      ]);

      return {
        waveImpedance,
        differentialImpedance,
        effectiveDielectricConstant,
        crosstalk,
        skew,
        standingWaveRatio,
        sParameters,
        powerSupplyRejectionRatio,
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
        powerSupplyRejectionRatio,
      ] = await Promise.all([
        get_wave_impedance_with_wasm(),
        get_differential_impedance_with_wasm(),
        get_effective_dielectric_constant_with_wasm(),
        get_crosstalk_with_wasm(),
        get_skew_with_wasm(),
        get_standing_wave_ratio_with_wasm(),
        get_s_parameters_with_wasm(),
        get_psrr_with_wasm(),
      ]);

      return {
        waveImpedance,
        differentialImpedance,
        effectiveDielectricConstant,
        crosstalk,
        skew,
        standingWaveRatio,
        sParameters,
        powerSupplyRejectionRatio,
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

  createEffect(
    on(board, (value) => {
      if (!value) return;

      onSimulationFinished();
    }),
  );

  return (
    <section
      class={`parameters ${!!board() ? "" : "no-board"}`}
      aria-label="Parameters"
    >
      <Card
        title="Transmission Lines"
        hint={!!board() ? "" : "No board set"}
        focusable
      >
        <InfoItem
          label="Wave Impedance"
          value={formatValue(parameters()?.waveImpedance, "\u03A9")}
          focusable
        />
        <InfoItem
          label="Differential Impedance"
          value={formatValue(parameters()?.differentialImpedance, "\u03A9")}
          focusable
        />
        <InfoItem
          label="Effective Dielectric Constant"
          value={formatValue(parameters()?.effectiveDielectricConstant)}
          focusable
        />
      </Card>

      <Card
        title="Electromagnetic Compatibility (EMC)"
        hint={!!board() ? "" : "No board set"}
        speakableTitle="Electromagnetic Compatibility"
        focusable
      >
        <InfoItem
          label="Crosstalk"
          value={formatValue(parameters()?.crosstalk, "dB")}
          focusable
        />
      </Card>

      <Card
        title="High Speed Signal Integrity (SI)"
        hint={!!board() ? "" : "No board set"}
        speakableTitle="High Speed Signal Integrity"
        focusable
      >
        <InfoItem
          label="Skew"
          value={formatValue(parameters()?.skew, "ps")}
          focusable
        />
        <InfoItem
          label="Standing Wave Ratio (SWR)"
          value={formatValue(parameters()?.standingWaveRatio)}
          speakableLabel="Standing Wave Ratio"
          focusable
        />
        <InfoItem label="S Parameters" value="">
          <Table tableClass="board-table-nested" ariaLabel={sParametersLabel()}>
            <thead>
              <tr>
                <th scope="col">S11</th>
                <th scope="col">S21</th>
                <th scope="col">S12</th>
                <th scope="col">S22</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{formatComplex(parameters()?.sParameters.s11)}</td>
                <td>{formatComplex(parameters()?.sParameters.s21)}</td>
                <td>{formatComplex(parameters()?.sParameters.s12)}</td>
                <td>{formatComplex(parameters()?.sParameters.s22)}</td>
              </tr>
            </tbody>
          </Table>
        </InfoItem>
      </Card>

      <Card
        title="Power Integrity (PI)"
        hint={!!board() ? "" : "No board set"}
        speakableTitle="Power Integrity"
        focusable
      >
        <InfoItem
          label="Power-Supply Rejection Ratio (PSRR)"
          value={formatValue(parameters()?.powerSupplyRejectionRatio, "dB")}
          speakableLabel="Power Supply Rejection Ratio"
          focusable
        />
      </Card>
    </section>
  );
}
