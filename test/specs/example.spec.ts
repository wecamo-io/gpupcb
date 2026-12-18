// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

describe("My Tauri App", () => {
  it("should display Load file", async () => {
    // Wait for the app to fully load
    await browser.pause(500);

    // Find and check a heading
    const heading = await browser.$("h3");
    expect(await heading.getText()).toBe("Load file");
  });

  it("should mock Tauri commands", async () => {
    // Mock a Tauri command
    const mock = await browser.tauri.mock("get_user");
    await mock.mockReturnValue({ id: 1, name: "Test User" });

    // Execute code that uses the mocked command
    const user = await browser.tauri.execute(({ core }) => {
      return core.invoke("get_user");
    });

    expect(user).toEqual({ id: 1, name: "Test User" });
  });
});
