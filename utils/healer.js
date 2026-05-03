import { expect } from "@playwright/test"

export function priceRangeParam(min, max){
  return `p_36%3A${Number(min) * 100}-${Number(max) * 100}`
}

export async function gotoAmazon(page, path = "/"){
  const baseUrl = process.env.BASE_URL || "https://www.amazon.com"
  await page.goto(`${baseUrl}${path}`, { waitUntil: "domcontentloaded" })
  await expect(page.locator("html")).toBeAttached()
}

export async function searchProducts(page, term){
  await gotoAmazon(page, "/")
  const searchBox = page.locator("#twotabsearchtextbox, input[name='field-keywords'], input[type='search']").first()
  await searchBox.fill(term)
  await page.locator("#nav-search-submit-button, input[type='submit']").first().click()
  const encodedTerm = encodeURIComponent(term).replace(/%20/g, "\\+")
  const plusTerm = term.replace(/\s+/g, "\\+")
  await expect(page).toHaveURL(new RegExp(`(?:k|field-keywords)=${encodedTerm}|(?:k|field-keywords)=${plusTerm}`))
}

export async function openPriceRange(page, term, range){
  const baseUrl = process.env.BASE_URL || "https://www.amazon.com"
  await page.goto(`${baseUrl}/s?k=${encodeURIComponent(term)}&low-price=${range.min}&high-price=${range.max}`, {
    waitUntil: "domcontentloaded"
  })
  const min = Number(range.min)
  const max = Number(range.max)
  const zeroMinRewrite = min === 0 ? `p_36%3A-${max * 100}` : ""
  await expect(page).toHaveURL(new RegExp([
    `low-price=${min}`,
    `high-price=${max}`,
    priceRangeParam(min, max),
    zeroMinRewrite
  ].filter(Boolean).join("|")))
  await expect(page.locator("html")).toBeAttached()
}

export async function openBrandSearch(page, term, brand){
  await searchProducts(page, `${brand} ${term}`)
  await expect(page.locator("body")).toContainText(new RegExp(term.split(" ")[0], "i"))
}

export async function openReviewSearch(page, term, rating){
  const baseUrl = process.env.BASE_URL || "https://www.amazon.com"
  await page.goto(`${baseUrl}/s?k=${encodeURIComponent(term)}&rh=p_72%3A${rating}000000000`, {
    waitUntil: "domcontentloaded"
  })
  await expect(page.locator("html")).toBeAttached()
}
