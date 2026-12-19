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

    it("should have no WCAG 2.2 A and AA violations in the opened FDTD", async () => {
      const tab = await browser.$(
        '//button[contains(@class, "tab-open") and normalize-space(.)="FDTD"]',
      );
      await tab.click();

      const activeTab = await browser.$(
        '//button[contains(@class, "open-active-tab") and normalize-space(.)="FDTD"]',
      );
      await activeTab.waitForExist({ timeout: 5000 });
      await activeTab.click();

      const section = await browser.$('section[aria-label="FDTD simulation"]');
      await section.waitForExist({ timeout: 5000 });
      await browser.pause(500);

      const violations = await wcagScan();

      const closeButton = await browser.$(
        '//button[contains(@class, "close-active-tab") and @aria-label="Close FDTD in left sidebar."]',
      );
      await closeButton.click();
      await closeButton.waitForExist({ reverse: true, timeout: 5000 });

      assertNoViolations(violations, "a11y-report-fdtd.txt", "FDTD");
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
  });
});
