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

    it("should have no WCAG 2.2 A and AA violations when FDTD is added to the right sidebar", async () => {
      const addButton = await browser.$(
        '//button[@aria-label="Add FDTD to the right sidebar"]',
      );
      await addButton.click();

      const sidebar = await browser.$("aside.right.open");
      await sidebar.waitForExist({ timeout: 5000 });

      const section = await sidebar.$('section[aria-label="FDTD simulation"]');
      await section.waitForExist({ timeout: 5000 });
      // wait for the sidebar to finish appearing
      // it should take max 300 ms
      await browser.pause(500);

      const violations = await wcagScan();

      const closeButton = await browser.$(
        '//button[contains(@class, "close-active-tab") and @aria-label="Close FDTD in right sidebar."]',
      );
      await closeButton.click();
      await closeButton.waitForExist({ reverse: true, timeout: 5000 });

      const toggleButton = await browser.$("button.sidebar-toggle.right");
      await toggleButton.click();
      await sidebar.waitForExist({ reverse: true, timeout: 5000 });

      assertNoViolations(
        violations,
        "a11y-report-fdtd-right.txt",
        "FDTD in right sidebar",
      );
    });
  });

  describe("Hyperlynx file loaded", () => {
    afterEach(reload);

    it("should have no WCAG 2.2 A and AA violations", async () => {
      await loadHyperlynxFile();

      // enable FDTD method in ControlPanel
      const addControlPanel = await browser.$(
        '//button[@aria-label="Add Control Panel to the left sidebar"]',
      );
      await addControlPanel.click();

      const controlPanelTab = await browser.$(
        '//button[@aria-label="Open Control Panel in left sidebar."]',
      );
      await controlPanelTab.waitForExist({ timeout: 5000 });
      await controlPanelTab.click();

      const method =
        '//section[contains(@class, "control-panel")]//button[contains(@class, "panel-button") and normalize-space(.)="FDTD"]';
      await browser.$(method).waitForExist({ timeout: 5000 });
      await browser.$(method).click();
      await browser
        .$(`${method}[@aria-pressed="true"]`)
        .waitForExist({ timeout: 5000 });

      // open FDTD tab
      const addFdtd = await browser.$(
        '//button[@aria-label="Add FDTD to the left sidebar"]',
      );
      await addFdtd.click();

      const fdtdTab = await browser.$(
        '//button[@aria-label="Open FDTD in left sidebar."]',
      );
      await fdtdTab.waitForExist({ timeout: 5000 });
      await fdtdTab.click();

      const section = await browser.$(
        'aside.left section[aria-label="FDTD simulation"]',
      );
      await section.waitForExist({ timeout: 5000 });

      // search for WCAG violations before simulation starts
      const beforeSimulationViolations = await wcagScan();

      const startButton = await section.$(
        'button[aria-label="Start simulation"]',
      );
      await startButton.waitForEnabled({ timeout: 5000 });

      // clicking simulation start button disables it
      // it also enables stop simulation button
      await startButton.click();

      const stopButton = await section.$(
        'button[aria-label="Stop simulation"]',
      );
      await stopButton.waitForEnabled({ timeout: 5000 });

      // check for violations of WCAG while simulation is running
      const runningSimulationViolations = await wcagScan();

      assertNoViolations(
        beforeSimulationViolations,
        "a11y-report-fdtd-loaded.txt",
        "FDTD with loaded Hyperlynx file",
      );
      assertNoViolations(
        runningSimulationViolations,
        "a11y-report-fdtd-running.txt",
        "FDTD with running simulation",
      );
    });
  });
});
