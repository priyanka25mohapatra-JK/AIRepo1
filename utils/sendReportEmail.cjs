require("dotenv").config()
const fs = require("fs")
const path = require("path")
const nodemailer = require("nodemailer")
const archiver = require("archiver")

function readEmailConfig(){
  const filePath = path.resolve(process.env.REPORT_EMAIL_CONFIG || "config/email.config.json")
  if(!fs.existsSync(filePath)) return {}
  return JSON.parse(fs.readFileSync(filePath, "utf8"))
}

const emailConfig = readEmailConfig()
const smtpConfig = emailConfig.smtp || {}
const mailConfig = emailConfig.mail || {}

function pick(envName, configValue, fallback = ""){
  return process.env[envName] || configValue || fallback
}

function normalizeSmtpPassword(rawValue){
  const value = String(rawValue || "")
  return /gmail/i.test(String(smtpConfig.host || "")) ? value.replace(/\s+/g, "") : value
}

function isPlaceholderRecipient(value){
  return !value || /^(qa-team@example\.com|your_email@example\.com)$/i.test(String(value).trim())
}

const reportDir = pick("REPORT_DIR", emailConfig.reportDir, "playwright-report")
const projectName = pick("PROJECT_NAME", emailConfig.projectName, "AI_Playwright_20260503_185015")
const zipPath = path.resolve("reports", `${projectName}-${Date.now()}-report.zip`)

function required(name, value){
  if(!value) throw new Error(`${name} is required in .env or config/email.config.json to email reports`)
  return value
}

async function zipDirectory(sourceDir, outputFile){
  if(!fs.existsSync(sourceDir)) throw new Error(`Report folder not found: ${sourceDir}`)
  fs.mkdirSync(path.dirname(outputFile), { recursive: true })
  const output = fs.createWriteStream(outputFile)
  const archive = archiver("zip", { zlib: { level: 9 } })
  archive.pipe(output)
  archive.directory(sourceDir, false)
  await archive.finalize()
  await new Promise((resolve, reject) => {
    output.on("close", resolve)
    output.on("error", reject)
  })
}

async function main(){
  const sourceDir = path.resolve(reportDir)
  await zipDirectory(sourceDir, zipPath)

  const transporter = nodemailer.createTransport({
    host: required("SMTP_HOST", pick("SMTP_HOST", smtpConfig.host)),
    port: Number(pick("SMTP_PORT", smtpConfig.port, 587)),
    secure: String(pick("SMTP_SECURE", smtpConfig.secure, false)) === "true",
    auth: {
      user: required("SMTP_USER", pick("SMTP_USER", smtpConfig.user)),
      pass: required("SMTP_PASS", normalizeSmtpPassword(process.env[smtpConfig.passwordEnv || "SMTP_PASS"] || smtpConfig.password))
    }
  })

  const from = pick("REPORT_EMAIL_FROM", mailConfig.from, smtpConfig.user || process.env.SMTP_USER)
  const toCandidate = pick("REPORT_EMAIL_TO", mailConfig.to)
  const to = required("REPORT_EMAIL_TO", isPlaceholderRecipient(toCandidate) ? from : toCandidate)
  const baseMessage = {
    from,
    to,
    cc: pick("REPORT_EMAIL_CC", mailConfig.cc),
    bcc: pick("REPORT_EMAIL_BCC", mailConfig.bcc),
    subject: pick("REPORT_EMAIL_SUBJECT", mailConfig.subject, `Automation Report - ${projectName}`),
    text: pick("REPORT_EMAIL_BODY", mailConfig.body, `Attached automation report for ${projectName}.`),
  }

  try {
    const info = await transporter.sendMail({
      ...baseMessage,
      attachments: [{ filename: path.basename(zipPath), path: zipPath }]
    })
    console.log(`Report email sent: ${info.messageId || "ok"}`)
    return
  } catch (err) {
    const blockedByProvider = /552|blocked|security issue|attachment/i.test(String(err && err.message || ""))
    if(!blockedByProvider) throw err
    console.log(`Report attachment was blocked by the email provider: ${err.message}`)
  }

  const fallbackInfo = await transporter.sendMail({
    ...baseMessage,
    text: [
      baseMessage.text,
      "",
      "The report attachment was blocked by the email provider, so this email was sent without the zip file.",
      `Open the report locally: ${path.join(sourceDir, "index.html")}`,
      `Report folder: ${sourceDir}`
    ].join("\n")
  })
  console.log(`Report email sent without attachment: ${fallbackInfo.messageId || "ok"}`)
}

main().catch(err => {
  console.error("Failed to email report:", err.message)
  process.exit(1)
})
