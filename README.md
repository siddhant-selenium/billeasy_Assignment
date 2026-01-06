# Playwright E2E Automation – SauceDemo

## 📌 Project Overview

This project implements **end-to-end (E2E) test automation** for the **SauceDemo e-commerce application** using **Playwright with TypeScript**.  
It covers critical user journeys such as **login validation**, **cart operations**, and **complete checkout flows** using both **static and dynamically generated test data**.

The framework follows **industry-standard Page Object Model (POM)** with reusable utilities, clean separation of concerns, and scalable architecture.

---

## 🛠 Tech Stack

- Playwright
- TypeScript
- Node.js
- Faker
- Page Object Model (POM)

---

## 📂 Folder Structure

```text
playwright-e2e-saucedemo/
│
├── pages/
│   ├── BasePage.ts
│   ├── LoginPage.ts
│   ├── InventoryPage.ts
│   ├── CartPage.ts
│   └── CheckoutPage.ts
│
├── tests/
│   └── e2e/
│       ├── login.spec.ts
│       └── checkout.spec.ts
│
├── fixtures/
│   └── test-data.json
│
├── utils/
│   └── fakerUtils.ts
│
├── playwright.config.ts
├── package.json
└── README.md
```

---

## ⚙️ Project Setup

### Prerequisites

- Node.js (v18+)
- npm

### Install Dependencies

```bash
npm install
```

### Install Playwright Browsers

```bash
npx playwright install
```

---

## ▶️ Running Tests

### Run all tests (headless)

```bash
npx playwright test
```

### Run tests in headed mode

```bash
npx playwright test --headed
```

### Run a specific test file

```bash
npx playwright test tests/e2e/login.spec.ts
```

```bash
npx playwright test tests/e2e/checkout.spec.ts
```

### Debug mode

```bash
npx playwright test --debug
```

---

## 📊 Test Reports

```bash
npx playwright show-report
```

---

## 🧪 Test Coverage

### Login
- Valid login
- Invalid credentials
- Locked-out user
- Empty credentials validation

### Checkout
- Single product checkout
- Multiple products checkout
- Checkout with static data
- Checkout with dynamic faker data
- End-to-end order completion

---

## 🧠 Framework Highlights

- Page Object Model (POM)
- Reusable BasePage utilities
- Explicit waits and assertions
- Faker-based dynamic test data
- Scalable and maintainable design

---

## 🤖 AI Usage (Mandatory)

**AI Tool Used:** Claude (via Cursor IDE)

AI assistance was used for:
- Framework architecture design
- Page Object refactoring
- Error handling and wait strategy improvements
- Test optimization and readability

---

## ✅ Notes

This project reflects real-world QA automation best practices and is suitable for production-level testing and technical evaluations.
