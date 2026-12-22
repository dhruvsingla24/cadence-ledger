# Cadence

Minimal client-side ledger for tracking digital subscriptions, recurring payments, free trials, and price hikes in INR (₹).

**Live Demo:** https://cadence-ledger-nine.vercel.app

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Storage](https://img.shields.io/badge/Storage-localStorage-0F766E?style=flat-square)

## Features

- **Views:** Overview, All Subscriptions, Upcoming (14d), Calendar, and Cancelled / Paused.
- **INR Normalization:** Converts weekly, monthly, quarterly, and annual billing cycles into monthly equivalents and annualized run rates.
- **Alerts:** Highlights free trials expiring within 72 hours and flags price increases with rupee and percentage deltas.
- **Breakdowns:** Category mix bar, conic-gradient donut chart, and payment method / UPI AutoPay exposure.
- **Filtering & Search:** Global search plus filters for status, category, cycle, payment method, and sort order.
- **Backup & Restore:** Export CSV or JSON (`cadence-subscriptions` v1), and import JSON with validation and `skip`, `update`, or `replace` duplicate modes.
- **Persistence & Undo:** Stores records in `localStorage` under `cadence.subscriptions.v1` with toast undo on delete and mark-paid cycle advancement.

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `/` | Focus search |
| `N` | Open Add subscription modal |
| `Esc` | Close modal, menu, or sidebar |

## Project Structure

```text
├── index.html
├── styles.css
├── app.js
└── README.md
