"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error boundary caught:", error);
  }, [error]);

  return (
    <div
      className="container d-flex flex-column align-items-center justify-content-center text-center py-5"
      style={{ minHeight: "65vh" }}
    >
      <span className="badge bg-warning-subtle text-warning rounded-pill px-3 py-2 mb-3">
        Something went wrong
      </span>
      <h2 className="fw-bold mb-2" style={{ color: "#1e2170" }}>
        We hit an unexpected bump in the road
      </h2>
      <p className="text-muted mb-4" style={{ maxWidth: 460 }}>
        Please try reloading this view, or return to the homepage to continue exploring RS Holidays.
      </p>
      <div className="d-flex gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="btn btn-primary rounded-pill px-4 fw-semibold"
        >
          Try Again
        </button>
        <Link href="/" className="btn btn-outline-secondary rounded-pill px-4 fw-semibold">
          Back to Home
        </Link>
      </div>
    </div>
  );
}
