# Banking Transactions App

A simple banking web application built with **Angular 20** and **Angular Material**. Users can create chequing and savings accounts, transfer funds between accounts, and view transaction history. Data is persisted in the browser using **localStorage**.

## Prerequisites

- **Node.js** 18+ (20+ recommended)
- **npm** 9+

## Setup and run

First, clone the repository and navigate into the project directory:

```bash
git clone https://github.com/YOUR_USERNAME/banking-transactions-app.git
cd banking-transactions-app
```

Install dependencies and start the development server:

```bash
npm install
npm start
```

Open [http://localhost:4200](http://localhost:4200).

## Manual test flow

1. Open the app → Dashboard shows empty state.
2. **New Account** → create a Chequing account (e.g. $1000) → success snackbar.
3. Create a second Savings account (e.g. $500).
4. **Transfer** → select From/To, enter amount → **Transfer funds** → balances update; snackbar appears.
5. **History** → filter by account → transfer appears.
6. Refresh the browser → accounts, balances, and history persist.
7. Open an invalid URL (e.g. `/unknown`) → **404 page** appears with options to return to the dashboard or other sections.

## localStorage keys

| Key                    | Data                  |
| ---------------------- | --------------------- |
| `banking-accounts`     | Account list          |
| `banking_transactions` | Transfer transactions |

## Notes

- **Dashboard** is an extra overview page and does not replace the required flows.

## Page not found (404)

If a user enters a **wrong or invalid URL**, the app does **not** break. Angular Router catches unknown paths and shows a dedicated **404 — Page not found** screen that:

- Explains that the page does not exist.
- Offers a **Go to Dashboard** button.
- Provides quick links to **New Account**, **Transfer**, and **History**.

## Features

| Dashboard | `/` | Overview of accounts, balances, and transfer count |
| New Account | `/accounts` | Create chequing or savings account with initial balance |
| Transfer | `/transfers` | Transfer funds between accounts |
| History | `/transactions` | View and filter transfer history |
| Not Found | `**` (any invalid URL) | Friendly 404 page with navigation back to the app |

Example: visit `http://localhost:4200/unknown` to see the 404 page.
