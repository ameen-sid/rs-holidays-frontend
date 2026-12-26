"use client";

import React from "react";
import { useCurrency, Currency } from "../context/CurrencyContext";

const CURRENCIES: { code: Currency; label: string; symbol: string }[] = [
  { code: "INR", label: "INR", symbol: "₹" },
  { code: "USD", label: "USD", symbol: "$" },
  { code: "EUR", label: "EUR", symbol: "€" },
];

export default function CurrencySelector() {
  const { currency, setCurrency } = useCurrency();

  return (
    <div
      className="d-inline-flex align-items-center gap-1 rounded-pill px-2 py-1"
      style={{
        background: "rgba(255, 255, 255, 0.16)",
        backdropFilter: "blur(8px)",
        border: "1px solid rgba(255, 255, 255, 0.28)",
      }}
      role="group"
      aria-label="Select currency"
    >
      {CURRENCIES.map((item) => {
        const isActive = currency === item.code;
        return (
          <button
            key={item.code}
            type="button"
            onClick={() => setCurrency(item.code)}
            className="border-0 rounded-pill px-2 py-1 fw-semibold"
            style={{
              fontSize: "12px",
              lineHeight: 1.2,
              cursor: "pointer",
              transition: "all 0.2s ease",
              background: isActive ? "#ffffff" : "transparent",
              color: isActive ? "#1E2170" : "#ffffff",
            }}
          >
            {item.symbol} {item.label}
          </button>
        );
      })}
    </div>
  );
}
