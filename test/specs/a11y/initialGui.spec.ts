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
});
