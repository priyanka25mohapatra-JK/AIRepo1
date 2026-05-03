import { BasePage } from "./BasePage.js"
export class LoginPage extends BasePage {
  constructor(page){
    super(page)
    this.usernameInput  = "#username"
    this.passwordInput  = "#password"
    this.loginButton    = "#login-btn"
    this.errorMessage   = ".error-message"
  }
  async navigate(){ await super.navigate("/login") }
  async login(username, password){
    await this.fill(this.usernameInput, username)
    await this.fill(this.passwordInput, password)
    await this.click(this.loginButton)
  }
  async getError(){ return this.getText(this.errorMessage) }
}