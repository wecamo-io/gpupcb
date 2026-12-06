// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { createEffect, createMemo, createSignal, For, Show } from "solid-js";
import arrowRight from "../../../assets/arrow-right.svg";
import type { Board, Perimeter } from "../../../types";
import "./Info.css";
import "./Outline.css";

const CANVAS_WIDTH = 600;
const CANVAS_HEIGHT = 256;
const MARGIN = 8;

function OutlineItem(props: { name: string; value: string }) {
  return (
    <div class="info-item">
      <span class="info-label">{props.name}</span>
      <span class="info-value">{props.value}</span>
    </div>
  );
}

export default function OutlineSection(props: { board: Board }) {
  const [isOpen, setIsOpen] = createSignal(false);

  const outline = () => props.board.outline ?? [];
  const fmt = (n: number) => n.toFixed(4);
  const unit = () => (props.board.units === "metric" ? "mm" : "in");

  const drawOutline = (
    canvas: HTMLCanvasElement,
    outline: Perimeter[],
    bounds: { minX: number; minY: number; width: number; height: number },
  ) => {
    // get context and set dimensions
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const scale = Math.min(
      (CANVAS_WIDTH - 2 * MARGIN) / (bounds.width || 1),
      (CANVAS_HEIGHT - 2 * MARGIN) / (bounds.height || 1),
    );
    const offsetX = (CANVAS_WIDTH - bounds.width * scale) / 2;
    const offsetY = (CANVAS_HEIGHT + bounds.height * scale) / 2;

    // configure the context
    ctx.setTransform(
      scale,
      0,
      0,
      -scale,
      offsetX - bounds.minX * scale,
      offsetY + bounds.minY * scale,
    );
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 2 / scale;

    // draw the outline
    ctx.beginPath();

    for (const p of outline) {
      ctx.moveTo(p.x1, p.y1);

      if (p.type === "segment") {
        ctx.lineTo(p.x2, p.y2);
      } else {
        const { xc, yc, radius } = p.type.arc;
        ctx.arc(
          xc,
          yc,
          radius,
          // use equation for cartesian plane coordinates
          // to find starting and ending coords of an arc
          Math.atan2(p.y1 - yc, p.x1 - xc),
          Math.atan2(p.y2 - yc, p.x2 - xc),
        );
      }
    }

    ctx.stroke();
  };

  const stats = createMemo(() => {
    if (outline().length === 0) return null;

    const allX = outline().flatMap((p) => [p.x1, p.x2]);
    const allY = outline().flatMap((p) => [p.y1, p.y2]);
    const minX = Math.min(...allX);
    const minY = Math.min(...allY);
    const maxY = Math.max(...allY);
    const width = Math.max(...allX) - minX;
    const height = maxY - minY;

    return {
      width,
      height,
      minX,
      minY,
    };
  });

  return (
    <details
      class="info-section"
      onToggle={(e) => setIsOpen(e.currentTarget.open)}
    >
      <summary class="info-summary">
        <img
          src={arrowRight}
          alt="arrow-right"
          height={12}
          width={12}
          style={{ rotate: isOpen() ? "90deg" : "0deg" }}
        />
        <span class="info-title">Outline</span>
        <span class="info-hint">
          <Show when={stats()} fallback="empty">
            {(outlineStats) =>
              `${fmt(outlineStats().width)} × ${fmt(outlineStats().height)} ${unit()}`
            }
          </Show>
        </span>
      </summary>

      <div class="info-content">
        <Show
          when={stats()}
          fallback={<p class="outline-empty">No outline defined.</p>}
        >
          {(outlineStats) => (
            <>
              <div class="info-grid">
                <OutlineItem
                  name="Width"
                  value={`${fmt(outlineStats().width)} ${unit()}`}
                />
                <OutlineItem
                  name="Height"
                  value={`${fmt(outlineStats().height)} ${unit()}`}
                />
              </div>

              <canvas
                class="outline-preview"
                width={CANVAS_WIDTH}
                height={CANVAS_HEIGHT}
                ref={(canvas) =>
                  createEffect(() =>
                    drawOutline(canvas, outline(), outlineStats()),
                  )
                }
              />

              <div class="outline-table-wrap">
                <table class="outline-table">
                  <tr>
                    <For each={["", "Type", "Start", "End", "Center"]}>
                      {(name) => <th>{name}</th>}
                    </For>
                  </tr>

                  <For each={outline()}>
                    {(perimeter, index) => (
                      <tr>
                        <td>{index() + 1}</td>
                        <td>{perimeter.type === "segment" ? "Line" : "Arc"}</td>
                        <td>
                          {fmt(perimeter.x1)}, {fmt(perimeter.y1)}
                        </td>
                        <td>
                          {fmt(perimeter.x2)}, {fmt(perimeter.y2)}
                        </td>
                        <td>
                          {perimeter.type === "segment"
                            ? "—"
                            : `${fmt(perimeter.type.arc.xc)}, ${fmt(perimeter.type.arc.yc)}`}
                        </td>
                      </tr>
                    )}
                  </For>
                </table>
              </div>
            </>
          )}
        </Show>
      </div>
    </details>
  );
}
