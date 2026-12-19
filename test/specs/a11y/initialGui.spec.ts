// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { assertNoViolations, wcagScan } from "./wcag";

describe("Accessibility", () => {
  beforeEach(async () => {
    // wait for GUI to finish loading
    await browser.pause(500);
  });

  it("should have no WCAG 2.2 A and AA violations on the initially loaded GUI", async () => {
    const violations = await wcagScan();

    assertNoViolations(violations, "a11y-report-initial.txt", "initial GUI");
  });

  it("should display Load file", async () => {
    // Wait for the app to fully load
    await browser.pause(500);

    // Find and check a heading
    const heading = await browser.$("h3");
    expect(await heading.getText()).toBe("Load file");
  });

  // left sidebar is opened by default
  // right one is closed
  for (const state of [
    { name: "Open Left sidebar", initial: "true", toggled: "false" },
    { name: "Open Right sidebar", initial: "false", toggled: "true" },
  ]) {
    it(`should expose name and state of the ${state.name} toggle`, async () => {
      const button = `button.sidebar-toggle[aria-label="${state.name}"]`;

      await browser
        .$(`${button}[aria-expanded="${state.initial}"]`)
        .waitForExist({ timeout: 5000 });

      await browser.$(button).click();
      await browser
        .$(`${button}[aria-expanded="${state.toggled}"]`)
        .waitForExist({ timeout: 5000 });

      // go back to the initial state
      await browser.$(button).click();
      await browser
        .$(`${button}[aria-expanded="${state.initial}"]`)
        .waitForExist({ timeout: 5000 });
    });
  }
});
