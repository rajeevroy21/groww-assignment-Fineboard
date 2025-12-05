# FinBoard – Customizable Finance Dashboard

A customizable, real-time **finance monitoring dashboard** where users can build their own layouts by connecting to financial APIs and displaying data through flexible widgets.

> Built with **Next.js + TypeScript + Tailwind CSS + shadcn/ui + Zustand + Recharts**

---

## 🎯 Problem Statement

Create a customizable finance dashboard where users can build their own real-time finance monitoring dashboard by connecting to various financial APIs and displaying data through customizable widgets.

---

## 🎯 Objectives

1. Develop a **user-friendly dashboard builder** for visualizing finance data.
2. Enable integration with **multiple financial APIs**.
3. Support **drag-and-drop widget** layout customization.
4. Provide robust **state management and persistence**.

---

## 🧩 Features

### ✔️ Widget Management System

- **Add Widgets** by entering any financial API endpoint  
  (Example API included below)
- **Widget Views Supported:**
  - 📋 **Table View** – Paginated data grid with filtering & search
  - 🧾 **Finance Cards** – Market stats, gainers, performance, etc.
  - 📈 **Charts** – Line / Candle charts for price movements:
    - Daily / Weekly / Monthly
- **Remove Widgets** anytime
- **Drag-and-Drop Layout** to arrange widget positions
- **Widget Configuration Panel**
  - Select API fields to display
  - Choose display mode (Card / Table / Chart)
  - Set refresh interval for live data updates

---

### 🔌 API Integration

This dashboard supports **any JSON-based financial API**.

📌 Default API included in this project: **Coinbase Crypto Rates API**

```http
GET https://api.coinbase.com/v2/exchange-rates?currency=BTC
