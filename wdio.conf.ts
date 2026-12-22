// SPDX-FileCopyrightText: 2026 Wecamo <https://www.wecamo.io/>
//
// SPDX-License-Identifier: GPL 3.0

import { fileURLToPath } from "node:url";

const appBinary = fileURLToPath(
  new URL(
    `./src-tauri/target/debug/gpupcb-app${process.platform === "win32" ? ".exe" : ""}`,
    import.meta.url,
  ),
);

export const config = {
  runner: "local",
  specs: ["./test/specs/**/*.spec.ts"],
  maxInstances: 1,

  // Tauri service configuration
  services: [
    [
      "@wdio/tauri-service",
      {
        autoInstallTauriDriver: true,
        autoDownloadEdgeDriver: true,

        // ENABLE WDIO RUN LOGS WHEN A11Y TESTING DOES NOT WORK

        // captureBackendLogs: true,
        // captureFrontendLogs: true,

        appBinaryPath: appBinary,
        appArgs: ["--debug"],
        driverProvider: "embedded", // Embedded WebDriver: no external tauri-driver needed
        // driverProvider: 'official',  // Use external tauri-driver (explicit opt-in)
        // driverProvider: 'crabnebula',  // Use CrabNebula (requires paid API key)
      },
    ],
  ],

  // Capabilities
  capabilities: [
    {
      browserName: "tauri",
      "tauri:options": {
        application: appBinary, // Path to built binary
        args: ["--debug"],
      },
    },
  ],

  // Logging
  logLevel: "info",
  bail: 0,
  baseUrl: "http://localhost:4444",
  waitforTimeout: 10000,
  connectionRetryTimeout: 90000,
  connectionRetryCount: 3,

  // Test configuration
  framework: "mocha",
  mochaOpts: {
    ui: "bdd",
    timeout: 60000,
  },

  // Reporters
  reporters: ["spec"],

  // Hooks
  onPrepare: async () => {
    console.log("Starting test run...");
  },

  onComplete: async () => {
    console.log("Test run completed");
  },
};
