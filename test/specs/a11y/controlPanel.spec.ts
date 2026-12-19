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

    it("should have no WCAG 2.2 A and AA violations when ControlPanel is added to the right sidebar", async () => {
      const addButton = await browser.$(
        '//button[@aria-label="Add Control Panel to the right sidebar"]',
      );
      await addButton.click();

      const sidebar = await browser.$("aside.right.open");
      await sidebar.waitForExist({ timeout: 5000 });

      const section = await sidebar.$('section[aria-label="Control Panel"]');
      await section.waitForExist({ timeout: 5000 });
      // wait for the sidebar to finish appearing
      // it should take max 300 ms
      await browser.pause(500);

      const violations = await wcagScan();

      const closeButton = await browser.$(
        '//button[contains(@class, "close-active-tab") and @aria-label="Close Control Panel in right sidebar."]',
      );
      await closeButton.click();
      await closeButton.waitForExist({ reverse: true, timeout: 5000 });

      const toggleButton = await browser.$("button.sidebar-toggle.right");
      await toggleButton.click();
      await sidebar.waitForExist({ reverse: true, timeout: 5000 });

      assertNoViolations(
        violations,
        "a11y-report-control-panel-right.txt",
        "Control Panel in right sidebar",
      );
    });
  });
});
