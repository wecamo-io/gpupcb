// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { assertNoViolations, wcagScan } from "./wcag";

describe("Accessibility", () => {
  describe("No Hyperlynx file loaded", () => {
    beforeEach(async () => {
      // wait for GUI to finish loading
      await browser.pause(500);
    });

    it("should have no WCAG 2.2 A and AA violations in the opened FDFD", async () => {
      const tab = await browser.$(
        '//button[contains(@class, "tab-open") and normalize-space(.)="FDFD"]',
      );
      await tab.click();

      const activeTab = await browser.$(
        '//button[contains(@class, "open-active-tab") and normalize-space(.)="FDFD"]',
      );
      await activeTab.waitForExist({ timeout: 5000 });
      await activeTab.click();

      const section = await browser.$('section[aria-label="FDFD simulation"]');
      await section.waitForExist({ timeout: 5000 });
      await browser.pause(500);

      const violations = await wcagScan();

      const closeButton = await browser.$(
        '//button[contains(@class, "close-active-tab") and @aria-label="Close FDFD in left sidebar."]',
      );
      await closeButton.click();
      await closeButton.waitForExist({ reverse: true, timeout: 5000 });

      assertNoViolations(violations, "a11y-report-fdfd.txt", "FDFD");
    });

    it("should have no WCAG 2.2 A and AA violations when FDFD is added to the right sidebar", async () => {
      const addButton = await browser.$(
        '//button[@aria-label="Add FDFD to the right sidebar"]',
      );
      await addButton.click();

      const sidebar = await browser.$("aside.right.open");
      await sidebar.waitForExist({ timeout: 5000 });

      const section = await sidebar.$('section[aria-label="FDFD simulation"]');
      await section.waitForExist({ timeout: 5000 });
      // wait for the sidebar to finish appearing
      // it should take max 300 ms
      await browser.pause(500);

      const violations = await wcagScan();

      const closeButton = await browser.$(
        '//button[contains(@class, "close-active-tab") and @aria-label="Close FDFD in right sidebar."]',
      );
      await closeButton.click();
      await closeButton.waitForExist({ reverse: true, timeout: 5000 });

      const toggleButton = await browser.$("button.sidebar-toggle.right");
      await toggleButton.click();
      await sidebar.waitForExist({ reverse: true, timeout: 5000 });

      assertNoViolations(
        violations,
        "a11y-report-fdfd-right.txt",
        "FDFD in right sidebar",
      );
    });
  });
});
