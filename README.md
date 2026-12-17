# AI Projects Showcase

**Find Ready-Made AI Projects. Talk Directly To The Builder.**

A showcase and direct booking platform where AI builders (students, indie developers) list ready-to-deploy AI projects, and clients (business owners, clinics, coaching centres, local shops) browse by domain and connect directly with the builder on WhatsApp.

---

## Problem
- Indian businesses, clinics, coaching centres, and local shops want practical AI automation (WhatsApp bots, appointment systems, reels generators) but don't know where to find reliable, affordable builders.
- Builders and student developers build great AI projects that sit idle on GitHub because they lack a clean storefront to showcase them to real clients.

## Solution
**AI Showcase** bridges builders and clients directly—with **zero middleman** and **zero commission**. Clients browse domain-wise, inspect features and pricing in INR, and book or message the builder directly on WhatsApp.

---

## Features
- **Domain-Wise Discovery**: Filter by `Business Automation`, `Education`, `Shop & Local Business`, `Content & Reels`, `Web AI Tools`, and `Robotics & IoT`.
- **Combined Search, Filter & Sort**: Search by project title, builder name, or skill; filter by domain; sort by Latest, Price (Low/High), or Top Rated.
- **Direct WhatsApp Booking**: One-click WhatsApp CTA pre-filled with the project title, plus an interactive Booking Request modal with validation.
- **Post Your Project (`/add-project`)**: Builders can publish new projects with live card preview and `localStorage` persistence (`ai_showcase_projects`).
- **Builder Profiles (`/builder/:name`)**: Dedicated page showcasing all projects, skills, and average rating for each builder.

---

## Tech Stack
- **Frontend**: React 19 + Vite
- **Styling**: Tailwind CSS v4
- **Routing**: React Router DOM
- **Icons**: Lucide React
- **Persistence**: Browser `localStorage`

---

## How to Run

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Build for production
npm run build
```

---

## Screenshots
- *Home Page & Domain Explorer* (Placeholder)
- *Project Details & WhatsApp Booking Modal* (Placeholder)
- *Add Project with Live Card Preview* (Placeholder)

---

## Future Scope
- **Premium Listing**: Featured/pinned placement at the top of domain categories for builders.
- **Sponsored Ads**: Relevant SaaS, cloud, and API tool advertisements.
- **Lead Fee**: Optional pay-per-qualified-lead model for high-ticket enterprise AI projects.
