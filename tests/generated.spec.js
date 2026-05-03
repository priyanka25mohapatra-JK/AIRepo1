import { test, expect } from "@playwright/test"
import { loadData } from "../utils/dataLoader.js"
import { openBrandSearch, openPriceRange, openReviewSearch, searchProducts } from "../utils/healer.js"

const data = loadData("testData")

test.describe("Healed Amazon automation", () => {
  test("search works from BASE_URL", async ({ page }) => {
    await searchProducts(page, data.searchTerms[0])
    await expect(page.locator("body")).toContainText(new RegExp(data.searchTerms[0].split(" ")[0], "i"))
  })

  test("price range filter opens filtered result URL", async ({ page }) => {
    await openPriceRange(page, data.searchTerms[0], data.priceRanges[0])
  })

  test("low boundary price range is accepted", async ({ page }) => {
    await openPriceRange(page, data.searchTerms[1], data.priceRanges[1])
  })

  test("high boundary price range is accepted", async ({ page }) => {
    await openPriceRange(page, data.searchTerms[2], data.priceRanges[2])
  })

  test("brand focused search returns a result page", async ({ page }) => {
    await openBrandSearch(page, data.searchTerms[1], data.brands[0])
  })

  test("review filtered search returns a result page", async ({ page }) => {
    await openReviewSearch(page, data.searchTerms[1], data.reviewRatings[0])
  })
})
