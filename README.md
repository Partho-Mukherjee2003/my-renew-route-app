<div align="center">

# ♻️ RenewRoute

### Smart Waste Collection & Recycling Platform

**Your waste, collected. Your city, cleaner.**

A full-stack platform where households and businesses request waste pickup,
operators collect and recycle it, and admins manage the whole route —
from request to recycling, with online payment and an AI assistant.

[![Live Website](https://img.shields.io/badge/Live_Website-Visit-0C45B0?style=for-the-badge)](https://my-renew-route-app.vercel.app/)
[![Live Server](https://img.shields.io/badge/Live_Server-API-7A3E26?style=for-the-badge)](https://my-renew-route-server.vercel.app/)
[![Client Repo](https://img.shields.io/badge/GitHub-Client-2B211C?style=for-the-badge&logo=github)](https://github.com/Partho-Mukherjee2003/my-renew-route-app)
[![Server Repo](https://img.shields.io/badge/GitHub-Server-2B211C?style=for-the-badge&logo=github)](https://github.com/Partho-Mukherjee2003/my-renew-route-server)

</div>

---

## 🔑 Demo Accounts

| Role | Email | Password |
|---|---|---|
| **Admin** | `a@gmail.com` | `123456789` |
| **Operator** | `b@gmail.com` | `123456789` |
| **Customer** | `c@gmail.com` | `123456789` |

> Try the full flow: Customer requests a pickup → Admin approves & assigns an operator → Operator schedules & collects → Customer pays online → Operator records recycling → Completed.

---

## ✨ Highlights

- **Complete 3-role system** — Admin, Operator and Customer, each with their own dashboard, protected routes and role-based API access
- **Real business workflow** — `REQUESTED → APPROVED → SCHEDULED → COLLECTED → AWAITING_PAYMENT → PAID → COMPLETED`, plus `REJECTED` / `CANCELLED`
- **Online payment** — SSLCommerz gateway with server-side verification, duplicate-payment protection and retry for failed/cancelled payments
- **AI assistant** — Gemini-powered chatbot that explains waste categories, recycling and the pickup process
- **Backend-calculated pricing** — final fee is always computed on the server from actual collected weight × saved price per kg; nobody can type an arbitrary amount
- **Live statistics & charts** — MongoDB aggregation pipelines power revenue, category, area, recycling-center and status analytics with Recharts
- **In-app notifications** — every step (approval, scheduling, collection, payment, recycling) notifies the right user
- **Image uploads** — category, waste, collection-proof and profile images via ImgBB with type/size validation
- **Toast feedback everywhere** — login, logout, registration and every main action give instant toast notifications
- **Dark / light mode**, fully responsive on mobile, tablet and desktop

---

## 👥 Features by Role

### 🛠️ Admin
- Dashboard with 9 summary cards and 5 charts (monthly requests, monthly revenue, waste by category, recycled vs non-recycled, request status) plus area-wise and recycling-center performance
- Waste category CRUD with image upload, price per kg, active/inactive, details view, search, filter, sorting and pagination
- Operator management — create accounts, view details, assigned requests and collection statistics, activate/deactivate, delete unused operators
- Service area CRUD and recycling center CRUD
- Collection requests — search by request number/customer, filter by status/payment, view full details (waste photo, collection proof, recycling summary), approve & assign operator, reassign, reject with reason, cancel
- Delete protection: records already used in requests cannot be deleted, only deactivated

### 🚛 Operator
- Dashboard with assigned/scheduled/collected/completed stats, collection chart, waste-category distribution and total collected weight
- Assigned requests only — search, filter, sorting, pagination and a full details page
- Confirm/update pickup schedule, record actual weight per category with collection-proof upload and notes
- Recycling record after payment — recyclable + non-recyclable must equal collected weight, optional recycling center and processing notes

### 🏠 Customer
- Dashboard with total/pending/scheduled/completed requests, total waste collected, total paid, status overview and recent requests
- Multi-step pickup request — multiple categories, estimated kg, description, waste photo, address, active service area, date, time slot, live review with estimated fee
- My Requests with search, status filter, sorting, pagination, details page with status timeline, and cancel before collection
- Payments page — Pay Now through SSLCommerz, payment history table with transaction details
- Profile view and update with picture upload
- Write reviews that appear on the homepage

### 🌐 Public Website
- Hero, dynamic waste categories from MongoDB, Why Choose Us, How It Works, Recycling Awareness, FAQ and customer reviews carousel
- Services and Waste Categories pages driven by the same database the admin manages — nothing hardcoded
- About, Privacy Policy and Terms pages
- Animated sections with Motion, custom 404 / 500 / Unauthorized / Access Denied pages

---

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

---

## 🔐 Security & Engineering Decisions

- Public registration can only create **Customer** accounts — role is locked server-side (`input: false`), so nobody can register as Admin/Operator
- Only Admin creates Operator accounts; users cannot change their own roles
- Frontend sends `Authorization: Bearer <token>`; Express verifies the JWT against Better Auth JWKS before every protected request
- Role middleware + resource ownership checks — customers see only their own requests/payments, operators only their assigned requests
- Payment is confirmed **only** after server-side gateway verification — the frontend success page is never trusted
- Duplicate transaction and duplicate successful payment prevention; failed payments never mark a request paid
- Category prices are snapshotted into each request, so later price changes never rewrite history
- Validation on both frontend and backend for registration, requests, categories, operators, recycling and payments

---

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

---

## 🚀 Run Locally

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

---

## 🎨 Design

A calm, natural palette built for an environmental product:

| Color | Hex | Use |
|---|---|---|
| Sand | `#DFBFA0` | Backgrounds, soft highlights |
| Terracotta | `#7A3E26` | Brand, headings, footer, sidebars |
| Cobalt | `#0C45B0` | Primary buttons, links, active states |

Standard line icons (Lucide), realistic photography, simple color-change hovers and a dotted "route" motif that runs through the logo, dashboards and chatbot.

---

## 👨‍💻 Author

**Partho Mukherjee** — CSE student at ISTT, Dhaka, building toward becoming a software engineer.

- GitHub: [@Partho-Mukherjee2003](https://github.com/Partho-Mukherjee2003)
- Portfolio: [my-portfolio-website-orpin-eight.vercel.app](https://my-portfolio-website-orpin-eight.vercel.app/)
- LinkedIn: [partho-mukherjee2005](https://www.linkedin.com/in/partho-mukherjee2005)

---

<div align="center">

**RenewRoute** — waste today, resource tomorrow. ♻️

</div>
