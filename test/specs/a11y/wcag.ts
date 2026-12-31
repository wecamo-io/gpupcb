// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import axe from "axe-core";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const REPORT_PATH = fileURLToPath(
  new URL("../../../logs/", import.meta.url),
);

export const WCAG_TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22a",
  "wcag22aa",
];

export const HYPERLYNX_FILE_NAME = "kicad.hyp";
export const HYPERLYNX_FILE_CONTENT = readFileSync(
  new URL(
    `../../../crates/hyperlynx/tests/fixtures/${HYPERLYNX_FILE_NAME}`,
    import.meta.url,
  ),
  "utf8",
);

export interface FailingNode {
  target: string;
  html: string;
  failure: string;
}

export interface Violation {
  id: string;
  impact?: string;
  help: string;
  helpUrl: string;
  nodes: FailingNode[];
}

export const wcagScan = async (): Promise<Violation[]> => {
  await browser.execute(async (source: string) => {
    if (!(window as any).axe) {
      const script: HTMLScriptElement = document.createElement("script");

      script.textContent = source;
      document.head.appendChild(script);
    }
  }, axe.source);

  // get the violations
  return browser.execute(async (tags: string[]): Promise<Violation[]> => {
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
  }, WCAG_TAGS);
};

export const assertNoViolations = (
  violations: Violation[],
  reportFile: string,
  scanName: string,
) => {
  if (violations.length === 0) return;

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
    `WCAG 2.2 A/AA accessibility report (${scanName}) - ${new Date().toISOString()}`,
    `Violated rules: ${violations.length}, failing elements: ${totalNodes}`,
    ...violations.map(
      (v) => `\t${v.id} (${v.impact}): ${v.nodes.length} element(s)`,
    ),
    "",
  ];

  const reportPath: string = `${REPORT_PATH}${reportFile}`;

  // write to logs/
  mkdirSync(dirname(reportPath), { recursive: true });
  writeFileSync(reportPath, [...summary, ...report].join("\n") + "\n");
  console.log(`Accessibility report written to ${reportPath}`);

  // pass the test when there are no violations
  expect(report).toEqual([]);
};

// requires Load File to be opened in the left sidebar
export const dropFile = async (
  fileName: string,
  fileContent: string,
): Promise<void> => {
  const dropZone = await browser.$("aside.left .drop-zone");
  await dropZone.waitForExist({ timeout: 5000 });

  // simulate hyperlynx file drop
  await browser.execute(
    (name: string, content: string) => {
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(new File([content], name));

      document.querySelector("aside.left .drop-zone")!.dispatchEvent(
        new DragEvent("drop", {
          bubbles: true,
          cancelable: true,
          dataTransfer,
        }),
      );
    },
    fileName,
    fileContent,
  );
};

// requires Load File to be opened in the left sidebar
export const loadHyperlynxFile = async (): Promise<void> => {
  await dropFile(HYPERLYNX_FILE_NAME, HYPERLYNX_FILE_CONTENT);

  // ensure filename is displayed
  // this means file has been loaded
  const boardInfo = await browser.$("aside.left .board-info");
  await boardInfo.waitForExist({ timeout: 5000 });

  const dropZone = await browser.$("aside.left .drop-zone");
  expect(await dropZone.getText()).toContain(HYPERLYNX_FILE_NAME);
};

// reset the state of loaded Hyperlynx file or its parsing error
export const reload = async (): Promise<void> => {
  await browser.execute(() => {
    setTimeout(() => window.location.reload(), 100);
  });
  await browser.pause(500);
  await browser.$(".board-info, .parse-error").waitForExist({
    reverse: true,
    timeout: 5000,
  });
};
