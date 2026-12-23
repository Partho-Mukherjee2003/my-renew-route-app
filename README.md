<div align="center">

<img src="docs/banner.svg" alt="RenewRoute: smart waste collection and recycling platform" width="100%">

### Your waste, collected. Your city, cleaner.

[![Live Website](https://img.shields.io/badge/Live_Website-Visit-0C45B0?style=for-the-badge)](https://my-renew-route-app.vercel.app/)
[![Live Server](https://img.shields.io/badge/Live_Server-API-7A3E26?style=for-the-badge)](https://my-renew-route-server.vercel.app/)
[![Client Repo](https://img.shields.io/badge/GitHub-Client-2B211C?style=for-the-badge&logo=github)](https://github.com/Partho-Mukherjee2003/my-renew-route-app)
[![Server Repo](https://img.shields.io/badge/GitHub-Server-2B211C?style=for-the-badge&logo=github)](https://github.com/Partho-Mukherjee2003/my-renew-route-server)

![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat-square&logo=nextdotjs&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0F766E?style=flat-square&logo=tailwindcss&logoColor=white) ![Node.js](https://img.shields.io/badge/Node.js-3C873A?style=flat-square&logo=nodedotjs&logoColor=white) ![Express](https://img.shields.io/badge/Express-2B211C?style=flat-square&logo=express&logoColor=white) ![MongoDB](https://img.shields.io/badge/MongoDB-116149?style=flat-square&logo=mongodb&logoColor=white) ![Gemini](https://img.shields.io/badge/Gemini_API-4B5FD6?style=flat-square&logo=googlegemini&logoColor=white) ![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

[Demo](#-try-it-in-2-minutes) • [Highlights](#-engineering-highlights) • [Workflow](#-how-a-request-travels) • [Features](#-features-by-role) • [Architecture](#-architecture) • [Run locally](#-run-locally)

</div>

---

## 📌 Overview

**RenewRoute** is a full-stack platform for waste collection in Dhaka. Households and businesses request a pickup, operators collect and record it, and admins manage everything from approval to recycling.

**The problem:** a lot of recyclable waste ends up on roadsides and in drains because disposing of it properly is inconvenient.
**The solution:** one request, doorstep collection, price based on actual weight, online payment and a recycling record.

## 🚀 Try it in 2 minutes

| Role | Email | Password |
|---|---|---|
| **Admin** | `a@gmail.com` | `123456789` |
| **Operator** | `b@gmail.com` | `123456789` |
| **Customer** | `c@gmail.com` | `123456789` |

> Try the full flow: Customer requests a pickup → Admin approves & assigns an operator → Operator schedules & collects → Customer pays online → Operator records recycling → Completed.

## ⭐ Engineering Highlights

| Challenge | How RenewRoute handles it |
|---|---|
| Three kinds of users | Separate Admin, Operator and Customer dashboards, with role checks and ownership checks on the API |
| Users tampering with price | Final fee is computed on the server from collected weight × the saved price per kg |
| Fake payment success | SSLCommerz (sandbox) payments are verified on the server before a request is marked paid |
| Double payment | Duplicate transaction and duplicate successful payment prevention, with retry for failed ones |
| Prices changing later | Category price is snapshotted into each request |
| Making data useful | MongoDB aggregation pipelines feeding Recharts dashboards |
| Helping new users | Gemini-powered assistant for waste and pickup questions |

## 🔄 How a request travels

<img src="docs/workflow.svg" alt="Requested, Approved, Scheduled, Collected, Awaiting payment, Paid, Completed" width="100%">

A request can also end as `REJECTED` or `CANCELLED`.

| Step | Who acts |
|---|---|
| Request a pickup | Customer |
| Approve and assign an operator | Admin |
| Schedule, collect and record weight | Operator |
| Pay online | Customer |
| Record recycling and complete | Operator |

## 👥 Features by Role

<details>
<summary><b>🏠 Customer</b></summary>
<br>

- Dashboard with total/pending/scheduled/completed requests, total waste collected, total paid, status overview and recent requests
- Multi-step pickup request — multiple categories, estimated kg, description, waste photo, address, active service area, date, time slot, live review with estimated fee
- My Requests with search, status filter, sorting, pagination, details page with status timeline, and cancel before collection
- Payments page — Pay Now through SSLCommerz, payment history table with transaction details
- Profile view and update with picture upload
- Write reviews that appear on the homepage

</details>

<details>
<summary><b>🚛 Operator</b></summary>
<br>

- Dashboard with assigned/scheduled/collected/completed stats, collection chart, waste-category distribution and total collected weight
- Assigned requests only — search, filter, sorting, pagination and a full details page
- Confirm/update pickup schedule, record actual weight per category with collection-proof upload and notes
- Recycling record after payment — recyclable + non-recyclable must equal collected weight, optional recycling center and processing notes

</details>

<details>
<summary><b>🛠️ Admin</b></summary>
<br>

- Dashboard with 9 summary cards and 5 charts (monthly requests, monthly revenue, waste by category, recycled vs non-recycled, request status) plus area-wise and recycling-center performance
- Waste category CRUD with image upload, price per kg, active/inactive, details view, search, filter, sorting and pagination
- Operator management — create accounts, view details, assigned requests and collection statistics, activate/deactivate, delete unused operators
- Service area CRUD and recycling center CRUD
- Collection requests — search by request number/customer, filter by status/payment, view full details (waste photo, collection proof, recycling summary), approve & assign operator, reassign, reject with reason, cancel
- Delete protection: records already used in requests cannot be deleted, only deactivated

</details>

<details>
<summary><b>🌐 Public website</b></summary>
<br>

- Hero, dynamic waste categories from MongoDB, Why Choose Us, How It Works, Recycling Awareness, FAQ and animated customer reviews
- Services and Waste Categories pages driven by the same database the admin manages — nothing hardcoded
- About, Privacy Policy and Terms pages
- Animated sections with Motion, custom 404 / 500 / Unauthorized / Access Denied pages

</details>

## 🏗️ Architecture

```mermaid
flowchart LR
    U([Customer / Operator / Admin]) --> C[Next.js client]
    C --> A[Better Auth + Google OAuth]
    A --> D[(MongoDB)]
    C -- Bearer JWT --> S[Express API]
    S -. verifies with JWKS .-> A
    S --> D
    S --> P[SSLCommerz]
    S --> G[Gemini API]
    C --> I[ImgBB]
```

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js (App Router), TypeScript, Tailwind CSS, DaisyUI |
| Animation | Motion (scroll fade-in), CSS keyframe animations, React Toastify |
| Charts | Recharts |
| Authentication | Better Auth + MongoDB Adapter, Google OAuth, JWT (JWKS verification) |
| Backend | Node.js, Express.js (ES modules) |
| Database | MongoDB, Mongoose, aggregation pipelines |
| Payment | SSLCommerz (sandbox) with server-side validation |
| AI | Google Gemini API through a dedicated Express endpoint |
| Image Hosting | ImgBB |
| Deployment | Vercel (client + server) |

## 🔐 Security

- Public registration can only create **Customer** accounts — role is locked server-side (`input: false`), so nobody can register as Admin/Operator
- Only Admin creates Operator accounts; users cannot change their own roles
- Frontend sends `Authorization: Bearer <token>`; Express verifies the JWT against Better Auth JWKS before every protected request
- Role middleware + resource ownership checks — customers see only their own requests/payments, operators only their assigned requests
- Payment is confirmed **only** after server-side gateway verification — the frontend success page is never trusted
- Duplicate transaction and duplicate successful payment prevention; failed payments never mark a request paid
- Category prices are snapshotted into each request, so later price changes never rewrite history
- Validation on both frontend and backend for registration, requests, categories, operators, recycling and payments

## 🎨 Design and animation

A calm, natural palette built for an environmental product:

| Color | Hex | Use |
|---|---|---|
| Sand | `#DFBFA0` | Backgrounds, soft highlights |
| Terracotta | `#7A3E26` | Brand, headings, footer, sidebars |
| Cobalt | `#0C45B0` | Primary buttons, links, active states |

Standard line icons (Lucide), realistic photography, simple color-change hovers and a dotted "route" motif that runs through the logo and dashboards.

- Scroll fade-ins with Motion, plus CSS keyframe animations
- Dark and light mode, responsive on mobile, tablet and desktop
- Custom 404, 500, Unauthorized and Access Denied pages

<!-- SCREENSHOTS: add your images to docs/screens/, then remove these comment marks.
## 📸 Screenshots
| Home | Customer dashboard |
|---|---|
| ![Home](docs/screens/home.png) | ![Dashboard](docs/screens/dashboard.png) |
-->

## 🗂️ Project Structure

```
my-renew-route-app/          # Next.js client
├── src/
│   ├── app/                 # Pages: public, dashboard, operator, admin, auth
│   ├── Components/          # Navbar, Footer, sidebars, chatbot, reviews...
│   └── lib/                 # Better Auth config, API helper with JWT
└── ...

my-renew-route-server/       # Express server (separate repo)
├── index.js                 # Models, JWT/role middleware, all API routes
└── api/index.js             # Vercel serverless entry point
```

## 💻 Run Locally

**Client**
```bash
git clone https://github.com/Partho-Mukherjee2003/my-renew-route-app.git
cd my-renew-route-app
npm install
npm run dev
```

**Server**
```bash
git clone https://github.com/Partho-Mukherjee2003/my-renew-route-server.git
cd my-renew-route-server
npm install
npm run dev
```

### Environment Variables

Client `.env.local`:
```env
MONGODB_URI=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_IMGBB_API_KEY=
```

Server `.env`:
```env
PORT=5000
MONGODB_URI=
CLIENT_URL=http://localhost:3000
SERVER_URL=http://localhost:5000
SSLCOMMERZ_STORE_ID=
SSLCOMMERZ_STORE_PASSWD=
SSLCOMMERZ_BASE_URL=https://sandbox.sslcommerz.com
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.5-flash-lite
```

## 👨‍💻 Author

**Partho Mukherjee** — CSE student at ISTT, Dhaka, building toward becoming a software engineer.

- GitHub: [@Partho-Mukherjee2003](https://github.com/Partho-Mukherjee2003)
- Portfolio: [my-portfolio-website-orpin-eight.vercel.app](https://my-portfolio-website-orpin-eight.vercel.app/)
- LinkedIn: [partho-mukherjee2005](https://www.linkedin.com/in/partho-mukherjee2005)

---

<div align="center">

**RenewRoute**: waste today, resource tomorrow. ♻️

</div>
