// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import axe from "axe-core";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const REPORT_PATH = fileURLToPath(new URL("../../logs/", import.meta.url));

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

const wcagScan = async (): Promise<Violation[]> => {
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

const assertNoViolations = (
  violations: Violation[],
  reportFile: string,
  scanName: string,
): void => {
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

describe("Accessibility", () => {
  describe("No Hyperlynx file loaded", () => {
    beforeEach(async () => {
      // wait for GUI to finish loading
      await browser.pause(500);
    });

    it("should have no WCAG 2.2 A and AA violations on the initially loaded GUI", async () => {
      const violations = await wcagScan();

      assertNoViolations(violations, "a11y-report-initial.txt", "initial GUI");
    });

    it("should have no WCAG 2.2 A and AA violations in the opened Control Panel", async () => {
      const tab = await browser.$(
        '//button[contains(@class, "tab-open") and normalize-space(.)="Control Panel"]',
      );
      await tab.click();

      const activeTab = await browser.$(
        '//button[contains(@class, "open-active-tab") and normalize-space(.)="Control Panel"]',
      );
      await activeTab.waitForExist({ timeout: 5000 });
      await activeTab.click();

      const panel = await browser.$("section.control-panel");
      await panel.waitForExist({ timeout: 5000 });
      await browser.pause(500);

      const violations = await wcagScan();

      const closeButton = await browser.$(
        '//button[contains(@class, "close-active-tab") and @aria-label="Close Control Panel in left sidebar."]',
      );
      await closeButton.click();
      await closeButton.waitForExist({ reverse: true, timeout: 5000 });

      assertNoViolations(
        violations,
        "a11y-report-control-panel.txt",
        "Control Panel",
      );
    });
  });
});
