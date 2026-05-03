# Playwright TDD Automation Framework

## Generated for Jira Issues
- KAN-1226
- KAN-1227
- KAN-1228

## Stack
| | |
|---|---|
| Tool | Playwright |
| Pattern | TDD (Page Object Model) |
| Data Source | JSON |
| CI/CD | GitHub Actions |
| Cross-browser | BrowserStack + Local |
| Reporting | Allure |

## Setup
```bash
npm install
npx playwright install
cp .env.example .env   # fill in your values
```

## Run Tests
| Command | Description |
|---|---|
| `npm test` | All tests, all browsers |
| `npm run test:chrome` | Chrome only |
| `npm run test:firefox` | Firefox only |
| `npm run test:bs` | BrowserStack |
| `npm run test:parallel` | Parallel |
| `npm run allure:report` | Run + report |

## Push to GitHub
```bash
git init && git add . && git commit -m "Initial framework"
git remote add origin https://github.com/<your-org>/<repo>.git
git push -u origin main
```

> GitHub Actions pipeline triggers automatically on push.
> View runs: https://github.com/<your-org>/<repo>/actions

## Reporting
Selected report: Playwright HTML

| Command | Description |
|---|---|
| `npm run report:gen` | Generate/open the selected report |
| `npm run report:email` | Zip and email the selected report folder using SMTP values in `.env` |

Report folder: `playwright-report/`

Email config: `C:\Users\Admin\Documents\QA_Agent_enterprise\config\email.config.json`
