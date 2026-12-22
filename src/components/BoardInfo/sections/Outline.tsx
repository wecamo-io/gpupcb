// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { createEffect, createMemo, For, Show } from "solid-js";
import type { Board, Perimeter } from "../../../types";
import Expandable from "../../shared/Expandable";
import InfoItem from "../../shared/InfoItem";
import Table from "../../shared/Table";
import "./Outline.css";

const CANVAS_WIDTH = 600;
const CANVAS_HEIGHT = 256;
const MARGIN = 8;

export default function OutlineSection(props: { board: Board }) {
  const outline = () => props.board.outline ?? [];
  const fmt = (n: number) => n.toFixed(4);
  const unit = () => (props.board.units === "metric" ? "mm" : "in");

  const speakableUnit = (): string =>
    props.board.units === "metric" ? "millimeters" : "inches";

  const speakablePoint = (x: number, y: number): string =>
    `x ${fmt(x)}, y ${fmt(y)}`;

  const speakablePerimeter = (p: Perimeter, index: number): string => {
    const type = p.type === "segment" ? "Line" : "Arc";
    const center =
      p.type === "segment"
        ? ""
        : `, center ${speakablePoint(p.type.arc.xc, p.type.arc.yc)}`;

    return `${type} ${index + 1}: start ${speakablePoint(p.x1, p.y1)}, end ${speakablePoint(p.x2, p.y2)}${center}`;
  };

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
    <Expandable
      title="Outline"
      hint={
        <Show when={stats()} fallback="empty">
          {(outlineStats) => (
            <>
              <span aria-hidden="true">
                {`${fmt(outlineStats().width)} × ${fmt(outlineStats().height)} ${unit()}`}
              </span>
              <span class="visually-hidden">
                {`${fmt(outlineStats().width)} by ${fmt(outlineStats().height)} ${speakableUnit()}`}
              </span>
            </>
          )}
        </Show>
      }
    >
      <Show
        when={stats()}
        fallback={<p class="board-empty">No outline defined.</p>}
      >
        {(outlineStats) => (
          <>
            <div class="info-grid">
              <InfoItem
                label="Width"
                value={`${fmt(outlineStats().width)} ${unit()}`}
                focusable
              />
              <InfoItem
                label="Height"
                value={`${fmt(outlineStats().height)} ${unit()}`}
                focusable
              />
            </div>

            <canvas
              class="outline-preview"
              role="img"
              tabIndex={0}
              aria-label={`Board outline preview: ${fmt(outlineStats().width)} by ${fmt(outlineStats().height)} ${speakableUnit()}, ${outline().filter((p) => p.type === "segment").length} line segments and ${outline().filter((p) => p.type !== "segment").length} arcs`}
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
              ref={(canvas) =>
                createEffect(() =>
                  drawOutline(canvas, outline(), outlineStats()),
                )
              }
            />

            <Table tableClass="outline-table" ariaLabel="Outline segments">
              <thead>
                <tr>
                  <For each={["#", "Type", "Start", "End", "Center"]}>
                    {(name) => (
                      <th
                        scope="col"
                        aria-label={name === "#" ? "Number" : undefined}
                      >
                        {name}
                      </th>
                    )}
                  </For>
                </tr>
              </thead>

              <tbody>
                <For each={outline()}>
                  {(perimeter, index) => (
                    <tr
                      tabIndex={0}
                      aria-label={speakablePerimeter(perimeter, index())}
                    >
                      <td>{index() + 1}</td>
                      <td>{perimeter.type === "segment" ? "Line" : "Arc"}</td>
                      <td
                        aria-label={speakablePoint(perimeter.x1, perimeter.y1)}
                      >
                        {fmt(perimeter.x1)}, {fmt(perimeter.y1)}
                      </td>
                      <td
                        aria-label={speakablePoint(perimeter.x2, perimeter.y2)}
                      >
                        {fmt(perimeter.x2)}, {fmt(perimeter.y2)}
                      </td>
                      <td
                        aria-label={
                          perimeter.type === "segment"
                            ? "not applicable"
                            : speakablePoint(
                                perimeter.type.arc.xc,
                                perimeter.type.arc.yc,
                              )
                        }
                      >
                        {perimeter.type === "segment"
                          ? "—"
                          : `${fmt(perimeter.type.arc.xc)}, ${fmt(perimeter.type.arc.yc)}`}
                      </td>
                    </tr>
                  )}
                </For>
              </tbody>
            </Table>
          </>
        )}
      </Show>
    </Expandable>
  );
}
