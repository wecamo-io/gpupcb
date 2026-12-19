// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { onCleanup, onMount } from "solid-js";
import { useBoardContext } from "../context/board";
import { CanvasRenderer, create_renderer_with_wasm } from "../wasm/gpupcb";
import "./RendererCanvas.css";

export default function RendererCanvas() {
  const { fileName } = useBoardContext();
  let canvas!: HTMLCanvasElement;

  onMount(() => {
    let renderer: CanvasRenderer | undefined;
    let observer: ResizeObserver | undefined;
    let isDisposed = false;

    const size = (): [number, number] => [
      Math.round(canvas.clientWidth * window.devicePixelRatio),
      Math.round(canvas.clientHeight * window.devicePixelRatio),
    ];

    const start = async () => {
      const created = await create_renderer_with_wasm(canvas, ...size());

      if (isDisposed) {
        created.free();
        return;
      }

      renderer = created;

      observer = new ResizeObserver(() => renderer?.draw(...size()));
      observer.observe(canvas);
    };

    start().catch((err: unknown) => console.error("Renderer error:", err));

    onCleanup(() => {
      isDisposed = true;
      observer?.disconnect();
      renderer?.free();
    });
  });

  return (
    <canvas
      ref={canvas}
      class="renderer-canvas"
      role="img"
      aria-label={
        fileName()
          ? `Board visualization of ${fileName()}`
          : "Board visualization. No board loaded."
      }
    />
  );
}
