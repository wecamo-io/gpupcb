// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { readFileSync } from "node:fs";
import { assertNoViolations, wcagScan } from "./wcag";

const HYPERLYNX_FILE_NAME = "kicad.hyp";
const HYPERLYNX_FILE_CONTENT = readFileSync(
  new URL(
    `../../../crates/hyperlynx/tests/fixtures/${HYPERLYNX_FILE_NAME}`,
    import.meta.url,
  ),
  "utf8",
);

describe("Accessibility", () => {
  beforeEach(async () => {
    // wait for GUI to finish loading
    await browser.pause(500);
  });

  describe("No Hyperlynx file loaded", () => {
    // ======================================
    // FIRST TEST CASE IS MISSING BECAUSE
    // LOAD FILE SECTION IS ALREADY DISPLAYED
    // AS A DEFAULT ONE
    // ======================================

    it("should have no WCAG 2.2 A and AA violations wheb LoadFile is added to the right sidebar", async () => {
      const addButton = await browser.$(
        '//button[@aria-label="Add Load File to the right sidebar"]',
      );
      await addButton.click();

      const sidebar = await browser.$("aside.right.open");
      await sidebar.waitForExist({ timeout: 5000 });

      const section = await sidebar.$('section[aria-label="Load file"]');
      await section.waitForExist({ timeout: 5000 });
      // wait for the sidebar to finish appearing
      // it should take max 300 ms
      await browser.pause(500);

      const violations = await wcagScan();

      const closeButton = await browser.$(
        '//button[contains(@class, "close-active-tab") and @aria-label="Close Load File in right sidebar."]',
      );
      await closeButton.click();
      await closeButton.waitForExist({ reverse: true, timeout: 5000 });

      const toggleButton = await browser.$("button.sidebar-toggle.right");
      await toggleButton.click();
      await sidebar.waitForExist({ reverse: true, timeout: 5000 });

      assertNoViolations(
        violations,
        "a11y-report-load-file-right.txt",
        "Load File in right sidebar",
      );
    });
  });

  describe("Hyperlynx file loaded", () => {
    afterEach(async () => {
      await browser.execute(() => {
        setTimeout(() => window.location.reload(), 100);
      });
      await browser.pause(500);
      await browser.$(".board-info").waitForExist({
        reverse: true,
        timeout: 5000,
      });
    });

    it("should have no WCAG 2.2 A and AA violations", async () => {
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
        HYPERLYNX_FILE_NAME,
        HYPERLYNX_FILE_CONTENT,
      );

      // ensure filename is displayed
      // this means file has been loaded
      const boardInfo = await browser.$("aside.left .board-info");
      await boardInfo.waitForExist({ timeout: 5000 });
      expect(await dropZone.getText()).toBe(HYPERLYNX_FILE_NAME);

      // open sections
      const expandedSections = await browser.execute(() => {
        const sections = document.querySelectorAll<HTMLDetailsElement>(
          "aside.left .board-info details",
        );
        sections.forEach((section) => (section.open = true));

        return sections.length;
      });

      expect(expandedSections).toBeGreaterThan(0);

      // search for violations of WCAG
      const violations = await wcagScan();

      assertNoViolations(
        violations,
        "a11y-report-load-file-loaded.txt",
        "Load File with loaded Hyperlynx file",
      );
    });
  });
});
