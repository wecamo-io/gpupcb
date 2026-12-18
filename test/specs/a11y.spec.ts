// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import axe from "axe-core";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const REPORT_PATH = fileURLToPath(
  new URL("../../logs/a11y-report.txt", import.meta.url),
);

const WCAG_TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22a",
  "wcag22aa",
];

interface FailingNode {
  target: string;
  html: string;
  failure: string;
}

interface Violation {
  id: string;
  impact?: string;
  help: string;
  helpUrl: string;
  nodes: FailingNode[];
}

describe("Accessibility", () => {
  beforeEach(async () => {
    // wait for GUI to finish loading
    await browser.pause(500);
  });

  it("should have no WCAG 2.2 A and AA violations on the initial loaded GUI", async () => {
    await browser.execute(async (source: string) => {
      if (!(window as any).axe) {
        const script: HTMLScriptElement = document.createElement("script");

        script.textContent = source;
        document.head.appendChild(script);
      }
    }, axe.source);

    // get the violations
    const violations: Violation[] = await browser.execute(
      async (tags: string[]): Promise<Violation[]> => {
        const results = await (window as any).axe.run(document, {
          runOnly: { type: "tag", values: tags },
        });

        return results.violations.map((violation: any) => ({
          id: violation.id,
          impact: violation.impact,
          help: violation.help,
          helpUrl: violation.helpUrl,
          nodes: violation.nodes.map((node: any) => ({
            target: node.target.join(" "),
            html: node.html,
            failure: node.failureSummary ?? "",
          })),
        }));
      },
      WCAG_TAGS,
    );

    // make a report from found violations
    const report: string[] = violations.flatMap((violation) => [
      `${violation.id} (${violation.impact}): ${violation.help}`,
      `\tSee: ${violation.helpUrl}`,
      ...violation.nodes.map(
        (node) =>
          `\t- ${node.target}\n` +
          `\t\thtml: ${node.html}\n` +
          `\t\t${node.failure.trim().replace(/\n\s*/g, "\n\t\t")}`,
      ),
    ]);

    // make summary
    const totalNodes: number = violations.reduce(
      (sum, violation) => sum + violation.nodes.length,
      0,
    );

    const summary: string[] = [
      `WCAG 2.2 A/AA accessibility report - ${new Date().toISOString()}`,
      `Violated rules: ${violations.length}, failing elements: ${totalNodes}`,
      ...violations.map(
        (v) => `\t${v.id} (${v.impact}): ${v.nodes.length} element(s)`,
      ),
      "",
    ];

    // write to logs/
    mkdirSync(dirname(REPORT_PATH), { recursive: true });
    writeFileSync(REPORT_PATH, [...summary, ...report].join("\n") + "\n");
    console.log(`Accessibility report written to ${REPORT_PATH}`);

    // pass the test when there are no violations
    expect(report).toEqual([]);
  });
});
