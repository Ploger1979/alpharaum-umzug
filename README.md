# 🚚 Alpharaum Umzug – Enterprise Logistics, AI Quoting & Invoicing Platform

[![Live Website](https://img.shields.io/badge/Live_Website-alpharaum--umzug.de-065F46?style=for-the-badge&logo=google-chrome&logoColor=white)](https://alpharaum-umzug.de/)
[![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Google Gemini AI](https://img.shields.io/badge/Google_Gemini_AI-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![PDF Engine](https://img.shields.io/badge/PDF_Engine-jsPDF_%7C_Print-FF0000?style=for-the-badge&logo=adobeacrobatreader&logoColor=white)](https://github.com/parallax/jsPDF)
[![Testing](https://img.shields.io/badge/Testing-Playwright_%7C_Vitest-2EAD33?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![PWA](https://img.shields.io/badge/PWA-Installable_App-D97706?style=for-the-badge&logo=pwa&logoColor=white)](https://alpharaum-umzug.de/)

> **A mission-critical digital logistics, fixed-price quoting, and operations platform for Alpharaum Umzug (Rhein-Main & nationwide Germany) — also installable as a native-like Mobile & Desktop App (PWA).** Engineered with Next.js 16, React 19, MongoDB, and Tailwind CSS v4, featuring one-click PWA app installation (iOS, Android & Desktop), a conversational Gemini AI relocation advisor, algorithmic fixed-price & hourly moving calculators (Umzüge, Entrümpelungen, Hausmeisterservice), Alpharaum Verwaltung 2.0 RBAC admin portal, DIN 5008 compliant PDF invoice & offer engines, and automated testing with Vitest and Playwright.

---

## 📸 Preview

![Alpharaum Umzug Platform & PWA App Preview](./public/alpharaum-app-preview.png)

---

## 🌟 Key Features

- **📱 Installable Mobile & Desktop App (PWA) (`manifest.json`, `sw.js`, `AppInstallBanner.tsx`):** Can be installed directly onto any smartphone (Android / iOS) or desktop as a standalone app — providing fast access, instant 2-minute quotes, offline resilience, and an adaptive Dark Slate Emerald theme.

- **🤖 Google Gemini AI Conversational Assistant (`Chatbot.tsx`):** Real-time intelligent virtual relocation advisor capable of answering customer inquiries, capturing structured leads, and estimating relocation requirements.
- **🛡️ Alpharaum Verwaltung 2.0 & RBAC Admin Portal (`AdminShell.tsx`):** Protected management dashboard with role-based access control, JWT session security (`jose`), lead pipeline tracking, and one-click document workflows.
- **📑 Automated DIN 5008 PDF Invoice & Quotation Engines (`InvoiceGenerator.tsx`, `OfferGenerator.tsx`):** Enterprise-grade financial billing system generating legally compliant German invoices and binding fixed-price offers (Steuernummer, 19% VAT/MwSt calculation, sequential numbering) with direct PDF export (`jsPDF`, `html2canvas-pro`) and print formatting.
- **📐 Algorithmic Fixed-Price & Moving Cost Engine (`QuoteFormFull.tsx`, `QuoteFormShort.tsx`):** Dynamic multi-variable calculations factoring in total volume (m³), floor levels, elevator availability, hauling distance, packing supplies, furniture assembly, clearances (*Entrümpelungen*), and caretaker services (*Hausmeisterservice*).
- **📍 Smart German Address Autocomplete (`AddressAutocomplete.tsx`, `SplitAddressAutocomplete.tsx`):** Instant street, postal code, and city suggestions minimizing booking errors and validating nationwide German routes.
- **💬 WhatsApp Business & Live Consultation Integration:** Direct customer communication bridge with instant WhatsApp handoffs and live consultation triggers.
- **⚖️ Full Legal German Compliance:** Integrated statutory cancellation forms (`WiderrufForm.tsx`), GDPR-ready privacy architecture, Impressum, and AGB pages.
- **✉️ Enterprise Multi-Provider Email Delivery:** Reliable transactional notification pipeline powered by **Resend** and **Nodemailer**.
- **🧪 High-Fidelity Automated QA:** Complete test suite covering unit math validations, in-memory MongoDB integrations (`mongodb-memory-server`), and cross-browser E2E testing with **Playwright**.
- **🐳 Dockerized & Cloud-Ready Architecture:** Multi-stage `Dockerfile` and `netlify.toml` edge configuration with permanent 301 domain redirects.

---

## 🛠️ Tech Stack & Architecture

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework** | [Next.js 16 (App Router)](https://nextjs.org/) | Server-Side Rendering (SSR), Server Actions & API Route Handlers |
| **Frontend Library** | [React 19](https://react.dev/) | Concurrent UI rendering & modern component architecture |
| **Language** | [TypeScript 5](https://www.typescriptlang.org/) | Strict static typing across business rules, forms & models |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) & [Framer Motion](https://www.framer.com/motion/) | High-performance utility styles, Dark Slate Emerald theme & smooth motion |
| **Artificial Intelligence** | [Google Generative AI (Gemini)](https://ai.google.dev/) | Context-aware relocation chatbot & customer query processing |
| **Database & ODM** | [MongoDB](https://www.mongodb.com/) & [Mongoose 9](https://mongoosejs.com/) | Persistent quote storage, invoice records & admin accounts |
| **Document Generation** | [jsPDF](https://github.com/parallax/jsPDF) & [html2canvas-pro](https://github.com/yorickshan/html2canvas-pro) | Client-side and print-ready DIN 5008 PDF invoice & offer generation |
| **Security & Validation** | [Zod](https://zod.dev/), [Jose](https://github.com/panva/jose) & [bcryptjs](https://github.com/dcodeIO/bcrypt.js) | Strict runtime schema parsing, JWT sessions & password hashing |
| **Testing Suite** | [Vitest](https://vitest.dev/) & [Playwright](https://playwright.dev/) | Unit testing, integration safety & end-to-end browser workflows |
| **Containerization** | [Docker](https://www.docker.com/) | Reproducible multi-stage container build |

---

## ⚖️ Financial & Legal Engineering (German Standards)

1. **DIN 5008 Document Layouts:** Invoices and formal offers generated via `InvoiceGenerator.tsx` and `OfferGenerator.tsx` adhere strictly to German administrative design standards (sender line, recipient field, fold marks, tax breakdowns).
2. **Sequential Invoice Numbers:** Automated, atomic invoice numbering ensuring accounting integrity.
3. **VAT / MwSt Compliance:** Dual gross/net calculation with 19% VAT calculations and explicit Steuernummer display.
4. **Widerrufsrecht Integration:** Interactive cancellation form (`WiderrufForm.tsx`) allowing customers to submit legally binding statutory revocation notices online.

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v20.x or newer recommended)
- **MongoDB** instance (Local or Atlas)
- **npm**, **yarn**, or **pnpm**

### Environment Configuration

Create a `.env.local` file in the root directory (see `.env.example` for reference):

```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/alpharaum
ADMIN_SESSION_SECRET=your_secure_random_string_here
ADMIN_SECRET=your_admin_registration_secret_here
GEMINI_API_KEY=your_gemini_api_key
RESEND_API_KEY=your_resend_api_key
GOOGLE_MAPS_API_KEY=your_google_maps_api_key
NEXT_PUBLIC_SITE_URL=https://alpharaum-umzug.de
```

### Installation & Run

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Ploger1979/alpharaum-umzug.git
   cd alpharaum-umzug
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start local development server:**
   ```bash
   npm run dev
   ```

4. **Run Test Suites:**
   ```bash
   # Run Vitest Unit Tests
   npm run test:unit

   # Run Vitest Integration Tests
   npm run test:integration

   # Run Playwright End-to-End Tests
   npm run test:e2e
   ```

---

## 📦 Project Directory Structure

```plaintext
alpharaum-umzug/
├── src/
│   ├── app/                       # Next.js 16 App Router (Localized pages, Admin & API routes)
│   ├── components/                # Reusable logistics & admin UI components
│   │   ├── AdminShell.tsx         # Alpharaum Verwaltung 2.0 RBAC dashboard shell
│   │   ├── Chatbot.tsx            # Gemini AI customer relocation advisor
│   │   ├── InvoiceGenerator.tsx   # Legal DIN 5008 PDF invoice engine
│   │   ├── OfferGenerator.tsx     # Fixed-price customer quotation generator
│   │   ├── QuoteFormFull.tsx      # In-depth relocation estimation form
│   │   ├── AddressAutocomplete.tsx# German address autocomplete
│   │   ├── AppInstallBanner.tsx   # Session-aware PWA install prompt
│   │   └── WiderrufForm.tsx       # Statutory legal revocation form
│   ├── i18n/                      # next-intl routing & localization setup
│   ├── lib/                       # Business logic (pricing, mail, mongodb, auth, rate-limit)
│   ├── models/                    # Mongoose schemas (Invoice, Offer, Request, User)
│   └── messages/                  # Translation dictionaries
├── public/                        # Brand assets, PWA manifest, service worker & preview imagery
├── playwright/                    # Playwright browser configurations
├── tests/                         # End-to-end and integration test specifications
├── Dockerfile                     # Production multi-stage container definition
├── netlify.toml                   # Netlify build & 301 redirect rules
├── vitest.config.ts               # Vitest testing configuration
└── tsconfig.json                  # TypeScript compiler configuration
```

---

## 👨‍💻 Author

**Ayman Plöger**  
- Portfolio: [aymanbyte-portfolio.netlify.app](https://aymanbyte-portfolio.netlify.app/)  
- GitHub: [@Ploger1979](https://github.com/Ploger1979)  
- LinkedIn: [Ayman Plöger](https://www.linkedin.com/in/ayman-pl%C3%B6ger/)

---

## 📄 License

This project is proprietary and developed exclusively for **Alpharaum Umzug**.
