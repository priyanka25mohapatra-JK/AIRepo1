export class BasePage {
  constructor(page){ this.page = page }
  async navigate(path = ""){ await this.page.goto(process.env.BASE_URL + path) }
  async click(selector){ await this.page.waitForSelector(selector); await this.page.click(selector) }
  async fill(selector, value){ await this.page.waitForSelector(selector); await this.page.fill(selector, value) }
  async getText(selector){ await this.page.waitForSelector(selector); return this.page.textContent(selector) }
  async isVisible(selector){ return this.page.isVisible(selector) }
  async screenshot(name){ await this.page.screenshot({ path: `screenshots/${name}.png`, fullPage: true }) }
}