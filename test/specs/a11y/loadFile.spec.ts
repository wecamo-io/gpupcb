// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import {
  assertNoViolations,
  dropFile,
  HYPERLYNX_FILE_CONTENT,
  HYPERLYNX_FILE_NAME,
  loadHyperlynxFile,
  reload,
  wcagScan,
} from "./wcag";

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
    afterEach(reload);

    it("should have no WCAG 2.2 A and AA violations", async () => {
      await loadHyperlynxFile();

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

  describe("Hyperlynx file with parsing error", () => {
    afterEach(reload);

    beforeEach(async () => {
      // intentionally break the file contents
      const brokenContent = HYPERLYNX_FILE_CONTENT.replace(
        "X1=1.0",
        "X1=broken",
      );

      expect(brokenContent).not.toBe(HYPERLYNX_FILE_CONTENT);

      // drop file normally
      await dropFile(HYPERLYNX_FILE_NAME, brokenContent);

      const parseError = await browser.$(".parse-error");
      await parseError.waitForDisplayed({ timeout: 5000 });
    });

    it("should have no WCAG 2.2 A and AA violations", async () => {
      const parseError = await browser.$(".parse-error");

      // ensure the parser failed
      expect(await parseError.getText()).toContain("X1=broken");
      expect(await browser.$(".board-info").isExisting()).toBe(false);

      // ensure screen readers notice the error
      expect(await parseError.getAttribute("role")).toBe("alert");

      // search for violations of WCAG
      const violations = await wcagScan();

      assertNoViolations(
        violations,
        "a11y-report-load-file-error.txt",
        "Load File with parsing error",
      );
    });

    it("should close the error with X close button", async () => {
      const closeButton = await browser.$('button[aria-label="Close error"]');
      await closeButton.click();

      await browser
        .$(".parse-error")
        .waitForExist({ reverse: true, timeout: 5000 });
    });

    it("should close the error with Esc key", async () => {
      await browser.keys("Escape");

      await browser
        .$(".parse-error")
        .waitForExist({ reverse: true, timeout: 5000 });
    });
  });
});
