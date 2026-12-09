/* tslint:disable */
/* eslint-disable */

export class CanvasRenderer {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    draw(width: number, height: number): void;
}

export function add_simulation_entrypoint_with_wasm(method: any, entrypoint: any): any;

export function create_renderer_with_wasm(canvas: HTMLCanvasElement, width: number, height: number): Promise<CanvasRenderer>;

export function get_crosstalk_with_wasm(): number;

export function get_differential_impedance_with_wasm(): number;

export function get_effective_dielectric_constant_with_wasm(): number;

export function get_psrr_with_wasm(): number;

export function get_s_parameters_with_wasm(): any;

export function get_skew_with_wasm(): number;

export function get_standing_wave_ratio_with_wasm(): number;

export function get_wave_impedance_with_wasm(): number;

export function load_hyperlynx_with_wasm(filename: string, content: string): string;

export function set_frequency_with_wasm(value: number): number;

export function set_grid_density_with_wasm(value: number): number;

export function set_timestep_with_wasm(value: number): number;

export function set_visualization_with_wasm(value: any): any;
