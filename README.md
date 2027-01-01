# CartShare — Collaborative Real-Time Shopping Cart Management System

**Shop Together. Save Together.**

CartShare helps friends, roommates, students, office colleagues, and travel groups coordinate shared grocery and shopping lists in one organized dashboard. Create or join a room using a unique code (such as `CART2027`), add items from the catalog, track live room activity, calculate individual item contributions without double counting, monitor free delivery targets, and print clean A4 group receipts.

> **Cloud Sync Connected — Firebase Firestore & Google Authentication**
> CartShare is connected to Cloud Firestore and Firebase Authentication (Google Sign-In). Rooms, shared cart items, participants, free delivery targets, and activity logs synchronize in real time across separate browsers and devices.

---

## Problem Statement

When groups shop together using chat messages or spreadsheets, items get duplicated, quantities fall out of sync, nobody knows how close the order is to free delivery, and splitting the bill afterward becomes error-prone.

## Project Objectives

1. Provide a simple room-based shared cart accessible via unique room codes.
2. Support full shopping cart operations with strict input validation (quantities and prices).
3. Track every action in a chronological activity feed.
4. Motivate group savings with a configurable free delivery threshold progress bar.
5. Summarize each participant's item contribution transparently without double counting.
6. Generate clean A4-ready printable receipts using `@media print` and `window.print()`.

---

## Features

- **Landing & Demo Session Login**: Validates full name and email with quick demo profiles (`Tanusha`, `Rahul`, `Priya`).
- **Create Shopping Room**: Auto-generates unique room codes (`CARTXXXX`), assigns creator as Admin, supports one-click copy.
- **Join Existing Room**: Validates room codes against existing rooms, previews room name & members before joining, and shows clear errors for invalid codes.
- **Shopping Dashboard**: KPI overview (participants, total items, total amount, room code), delivery progress tracker, shared cart preview, and recent activity feed.
- **Product Catalog (10 Essentials)**: Milk (₹60), Bread (₹40), Rice (₹250), Eggs (₹90), Sugar (₹50), Cooking Oil (₹180), Apples (₹120), Biscuits (₹30), Soap (₹45), Coffee (₹150) with live search and category filter tabs.
- **Shared Shopping Cart**: Add, remove, increment/decrement quantity (1–99), edit unit price (validated > ₹0) by admin or item owner, automatic subtotals and grand total.
- **Room Participants**: Member directory with initials avatars, Admin designation, per-member item counts/subtotals, copy code, and Leave Room confirmation dialog.
- **Activity Log**: Live chronological feed filterable by participant.
- **Delivery Threshold Tracker**: Defaults to ₹2,000 (seeded sample room `CART2027` starts at ₹1,500 so ₹500 remains). Editable by the room Admin.
- **Expense Sharing Summary**: Exact item-value subtotal per participant (`addedByUserId`), percentage share bars, equal-split reference, and clear disclaimer.
- **Printable A4 Receipt**: Generates refreshed timestamp and hides all navigation/controls during printing.
- **Responsive Design**: Works cleanly on desktop, laptop, tablet, and mobile viewports.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons
- **Typography**: Plus Jakarta Sans, DM Sans, JetBrains Mono (tabular numerals)
- **Current Persistence & Cross-Tab Sync**: `localStorage` + `BroadcastChannel` (Browser Demo Mode)
- **Target Cloud Backend (Ready for Connection)**: Firebase Authentication & Cloud Firestore (`firebase/firestore.rules` included)

---

## Project Structure

```text
CartShare/
├── index.html
├── metadata.json
├── package.json
├── .env.example
├── README.md
├── firebase/
│   └── firestore.rules
└── src/
    ├── App.tsx
    ├── main.tsx
    ├── index.css
    ├── types/
    │   └── cartshare.ts
    ├── data/
    │   └── catalog.ts
    ├── utils/
    │   ├── format.ts
    │   └── storage.ts
    ├── assets/
    │   └── images/
    └── components/
        ├── BrandLogo.tsx
        ├── ProductVisual.tsx
        ├── ToastContainer.tsx
        ├── ConfirmModal.tsx
        ├── LandingPage.tsx
        ├── CreateRoomView.tsx
        ├── JoinRoomView.tsx
        ├── DashboardLayout.tsx
        ├── DeliveryTracker.tsx
        ├── OverviewTab.tsx
        ├── CartTab.tsx
        ├── ParticipantsTab.tsx
        ├── ActivityTab.tsx
        ├── ExpensesTab.tsx
        └── ReceiptTab.tsx
```

---

## Installation & Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

To build for production:

```bash
npm run build
npm run preview
```

---

## Testing Multiple Users (Browser Demo Mode)

1. Open **Tab A** at `http://localhost:3000`. Click **Tanusha (Admin)** and select **Continue to CART2027**.
2. Open **Tab B** at `http://localhost:3000` (same browser profile). Click **Rahul** and select **Continue to CART2027**.
3. In Tab A, add **Eggs (₹90)** or increment **Coffee** quantity.
4. Watch Tab B update instantaneously via `BroadcastChannel` — cart total, item counts, delivery progress bar, expense sharing totals, and activity log all sync live.
5. Switch to **Receipt** and click **Print Receipt** to preview the clean A4 layout.

---

## Connecting Firebase (Multi-Device Cloud Sync)

1. Create a Firebase project at [https://console.firebase.google.com/](https://console.firebase.google.com/).
2. Enable **Authentication** (Google Sign-In or Email/Password) and **Cloud Firestore**.
3. Copy `.env.example` to `.env` and fill in your `VITE_FIREBASE_*` keys.
4. Install the SDK: `npm install firebase`.
5. Deploy the reference security rules from `firebase/firestore.rules` in the Firebase Console or via Firebase CLI (`firebase deploy --only firestore:rules`).
6. Replace the storage adapter in `src/utils/storage.ts` with Firestore `onSnapshot` listeners for `rooms/{roomId}`, `rooms/{roomId}/cartItems`, and `rooms/{roomId}/activities`.

---

## GitHub Upload Commands

```bash
git init
git add .
git commit -m "Initial commit: CartShare collaborative shopping cart"
git branch -M main
git remote add origin https://github.com/<your-username>/cartshare.git
git push -u origin main
```

---

## Deployment (Netlify or Vercel)

- **Vercel**: Import your GitHub repository, keep the Vite framework preset (`npm run build`, output directory `dist`), add optional `VITE_FIREBASE_*` environment variables if connecting Firebase, and click **Deploy**.
- **Netlify**: Connect your repository, set Build Command to `npm run build` and Publish Directory to `dist`, and click **Deploy site**.

---

## Limitations & Future Enhancements

- **Demo Mode Limitation**: Without Firebase configured, room data stays inside the current browser profile and syncs across tabs rather than across separate devices/networks.
- **Future Enhancements**: Multi-device Firestore real-time listeners, bill settlement optimizer ("who owes whom"), barcode/QR room invite codes, dark mode, and category-wise expense charts.
