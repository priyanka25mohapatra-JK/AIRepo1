import { defineConfig, devices } from "@playwright/test"
import dotenv from "dotenv"
dotenv.config()

const isBS = process.env.BROWSERSTACK === "true"

export default defineConfig({
  testDir:       "./tests",
  timeout:       60000,
  retries:       isBS ? 2 : 1,
  workers:       isBS ? 5 : (process.env.PW_WORKERS || "75%"),
  fullyParallel: true,
  reporter: [
    ["list"],
    ["html", { outputFolder: "playwright-report", open: "never" }],
    ["allure-playwright", { outputFolder: "allure-results", detail: true, suiteTitle: true }]
  ],
  use: {
    // baseURL: process.env.BASE_URL,  // Set BASE_URL in .env when testing a running app
    screenshot: "only-on-failure",
    video:      "retain-on-failure",
    trace:      "on-first-retry"
  },
  projects: isBS ? [
    { name: "bs-chrome",  use: { connectOptions: { wsEndpoint: bsEndpoint("chrome",  "latest", "Windows 11") } } },
    { name: "bs-firefox", use: { connectOptions: { wsEndpoint: bsEndpoint("firefox", "latest", "Windows 11") } } },
    { name: "bs-safari",  use: { connectOptions: { wsEndpoint: bsEndpoint("safari",  "latest", "OS X Ventura") } } }
  ] : [
    { name: "chromium", use: { ...devices["Desktop Chrome"]  } },
    { name: "firefox",  use: { ...devices["Desktop Firefox"] } },
    { name: "webkit",   use: { ...devices["Desktop Safari"]  } }
  ]
})

function bsEndpoint(browser, version, os){
  return `wss://cdp.browserstack.com/playwright?caps=${encodeURIComponent(JSON.stringify({
    browser, browser_version: version, os,
    "browserstack.username":   process.env.BS_USERNAME,
    "browserstack.accessKey":  process.env.BS_ACCESS_KEY,
    build: process.env.GITHUB_RUN_ID || "local",
    name: "Playwright Suite"
  }))}`
}