"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { authApi } from "@/src/services/api";
import { CheckCircle2, XCircle, Loader2, ArrowRight } from "lucide-react";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [status, setStatus] = useState<"loading" | "success" | "error">(
    token ? "loading" : "error"
  );
  const [message, setMessage] = useState<string>(
    token ? "Verifying your email address..." : "No verification token provided in the URL."
  );

  useEffect(() => {
    if (!token) return;

    let isMounted = true;
    authApi
      .verifyEmail(token)
      .then((res) => {
        if (!isMounted) return;
        setStatus("success");
        setMessage(res.message || "Your email has been verified successfully!");
      })
      .catch((err: any) => {
        if (!isMounted) return;
        setStatus("error");
        setMessage(
          err.message ||
            "Verification failed. The token may be expired or already used."
        );
      });

    return () => {
      isMounted = false;
    };
  }, [token]);

  return (
    <div className="container min-vh-100 d-flex align-items-center justify-content-center py-5">
      <div
        className="card border-0 shadow-lg rounded-4 p-4 p-md-5 text-center"
        style={{ maxWidth: "520px", width: "100%" }}
      >
        {status === "loading" && (
          <div>
            <Loader2
              size={56}
              className="text-danger mx-auto mb-3 animate-spin"
              style={{ animation: "spin 1s linear infinite" }}
            />
            <h2 className="fw-bold text-dark mb-2">Verifying Your Account</h2>
            <p className="text-muted">{message}</p>
          </div>
        )}

        {status === "success" && (
          <div>
            <div className="text-success mb-3">
              <CheckCircle2 size={64} className="mx-auto" />
            </div>
            <h2 className="fw-bold text-dark mb-2">Email Verified!</h2>
            <p className="text-muted mb-4">{message}</p>
            <div className="d-flex flex-column gap-2">
              <Link
                href="/"
                className="btn bg-rs-gradient text-white rounded-pill py-2 fw-semibold d-inline-flex align-items-center justify-content-center gap-2"
              >
                <span>Continue to RS Holidays</span>
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        )}

        {status === "error" && (
          <div>
            <div className="text-danger mb-3">
              <XCircle size={64} className="mx-auto" />
            </div>
            <h2 className="fw-bold text-dark mb-2">Verification Failed</h2>
            <p className="text-muted mb-4">{message}</p>
            <div className="d-flex flex-column gap-2">
              <Link
                href="/"
                className="btn btn-outline-secondary rounded-pill py-2 fw-semibold"
              >
                Back to Home
              </Link>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-vh-100 d-flex align-items-center justify-content-center">
          <div className="spinner-border text-danger" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}

