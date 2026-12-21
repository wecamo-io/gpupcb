// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { assertNoViolations, reload, wcagScan } from "./wcag";

const TAB_NAMES = ["Load File", "Control Panel", "FDTD", "FDFD", "Parameters"];

const openAllTabs = async (side: string): Promise<void> => {
  for (const name of TAB_NAMES) {
    const button = await browser.$(
      `//div[@class="tab"][.//button[normalize-space(.)="${name}"]]//button[contains(@class, "affilliation ${side}")]`,
    );
    await button.click();

    const activeTab = await browser.$(
      `button.open-active-tab[aria-label="${name} in ${side} sidebar"]`,
    );
    await activeTab.waitForExist({ timeout: 5000 });
  }

  // wait for the sidebar to finish sliding in
  await browser.pause(500);
};

describe("Accessibility", () => {
  beforeEach(async () => {
    // wait for GUI to finish loading
    await browser.pause(500);
  });

  for (const side of ["left", "right"]) {
    describe(`All tabs opened in the ${side} sidebar`, () => {
      afterEach(reload);

      beforeEach(async () => {
        await openAllTabs(side);
      });

      it("should have no WCAG 2.2 A and AA violations", async () => {
        const violations = await wcagScan();

        assertNoViolations(
          violations,
          `a11y-report-all-tabs-${side}.txt`,
          `All tabs in ${side} sidebar`,
        );
      });
    });
  }
});
