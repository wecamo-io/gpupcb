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
  for (const sidebar of [
    { side: "left", isOpen: true },
    { side: "right", isOpen: false },
  ]) {
    it(`should expose name and state of the ${sidebar.side} sidebar toggle`, async () => {
      const toggle = (open: boolean) =>
        browser.$(
          `button.sidebar-toggle.${sidebar.side}[aria-label="${open ? "Close" : "Open"} ${sidebar.side} sidebar"][aria-expanded="${open}"]`,
        );

      await toggle(sidebar.isOpen).waitForExist({ timeout: 5000 });

      await toggle(sidebar.isOpen).click();
      await toggle(!sidebar.isOpen).waitForExist({ timeout: 5000 });

      // go back to the initial state
      await toggle(!sidebar.isOpen).click();
      await toggle(sidebar.isOpen).waitForExist({ timeout: 5000 });
    });
  }
});
