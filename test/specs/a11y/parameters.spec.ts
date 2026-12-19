// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import {
  assertNoViolations,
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
    it("should have no WCAG 2.2 A and AA violations in the opened Parameters", async () => {
      const tab = await browser.$(
        '//button[contains(@class, "tab-open") and normalize-space(.)="Parameters"]',
      );
      await tab.click();

      const activeTab = await browser.$(
        '//button[contains(@class, "open-active-tab") and normalize-space(.)="Parameters"]',
      );
      await activeTab.waitForExist({ timeout: 5000 });
      await activeTab.click();

      const section = await browser.$('section[aria-label="Parameters"]');
      await section.waitForExist({ timeout: 5000 });
      await browser.pause(500);

      const violations = await wcagScan();

      const closeButton = await browser.$(
        '//button[contains(@class, "close-active-tab") and @aria-label="Close Parameters in left sidebar."]',
      );
      await closeButton.click();
      await closeButton.waitForExist({ reverse: true, timeout: 5000 });

      assertNoViolations(
        violations,
        "a11y-report-parameters.txt",
        "Parameters",
      );
    });

    it("should have no WCAG 2.2 A and AA violations when Parameters is added to the right sidebar", async () => {
      const addButton = await browser.$(
        '//button[@aria-label="Add Parameters to the right sidebar"]',
      );
      await addButton.click();

      const sidebar = await browser.$("aside.right.open");
      await sidebar.waitForExist({ timeout: 5000 });

      const section = await sidebar.$('section[aria-label="Parameters"]');
      await section.waitForExist({ timeout: 5000 });
      // wait for the sidebar to finish appearing
      // it should take max 300 ms
      await browser.pause(500);

      const violations = await wcagScan();

      const closeButton = await browser.$(
        '//button[contains(@class, "close-active-tab") and @aria-label="Close Parameters in right sidebar."]',
      );
      await closeButton.click();
      await closeButton.waitForExist({ reverse: true, timeout: 5000 });

      const toggleButton = await browser.$("button.sidebar-toggle.right");
      await toggleButton.click();
      await sidebar.waitForExist({ reverse: true, timeout: 5000 });

      assertNoViolations(
        violations,
        "a11y-report-parameters-right.txt",
        "Parameters in right sidebar",
      );
    });
  });

  describe("Hyperlynx file loaded", () => {
    afterEach(reload);

    it("should have no WCAG 2.2 A and AA violations", async () => {
      await loadHyperlynxFile();

      // open Parameters tab
      const addParameters = await browser.$(
        '//button[@aria-label="Add Parameters to the left sidebar"]',
      );
      await addParameters.click();

      const parametersTab = await browser.$(
        '//button[@aria-label="Open Parameters in left sidebar."]',
      );
      await parametersTab.waitForExist({ timeout: 5000 });
      await parametersTab.click();

      const section = await browser.$(
        'aside.left section[aria-label="Parameters"]',
      );
      await section.waitForExist({ timeout: 5000 });

      // wait until parameters default --- values
      // are replaced by their post-simulation counterparts
      await browser.waitUntil(
        async () => !(await section.getText()).includes("---"),
        { timeout: 5000, timeoutMsg: "Parameters have not been loaded" },
      );

      // search for violations of WCAG
      const violations = await wcagScan();

      assertNoViolations(
        violations,
        "a11y-report-parameters-loaded.txt",
        "Parameters with loaded Hyperlynx file",
      );
    });
  });
});
