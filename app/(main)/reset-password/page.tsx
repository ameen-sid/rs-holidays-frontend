"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authApi } from "@/src/services/api";
import { Lock, Eye, EyeOff, CheckCircle2, AlertCircle, Loader2, ArrowRight } from "lucide-react";

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [verifying, setVerifying] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [tokenEmail, setTokenEmail] = useState("");
  const [tokenName, setTokenName] = useState("");
  const [verifyError, setVerifyError] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [resetSuccess, setResetSuccess] = useState(false);

  // ── Verify Reset Token on Mount ───────────────────────────
  useEffect(() => {
    if (!token) {
      setVerifying(false);
      setTokenValid(false);
      setVerifyError("No password reset token was provided in the link.");
      return;
    }

    let isMounted = true;
    authApi
      .verifyResetToken(token)
      .then((res) => {
        if (!isMounted) return;
        if (res.data?.valid) {
          setTokenValid(true);
          setTokenEmail(res.data.email || "");
          setTokenName(res.data.name || "");
        } else {
          setTokenValid(false);
          setVerifyError("This reset token is invalid or has expired.");
        }
      })
      .catch((err: any) => {
        if (!isMounted) return;
        setTokenValid(false);
        setVerifyError(
          err.message || "This password reset link is invalid, expired, or has already been used."
        );
      })
      .finally(() => {
        if (isMounted) setVerifying(false);
      });

    return () => {
      isMounted = false;
    };
  }, [token]);

  // ── Handle Password Reset Submission ──────────────────────
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError("");

    if (!newPassword || newPassword.length < 6) {
      setSubmitError("Password must be at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setSubmitError("Passwords do not match.");
      return;
    }

    if (!token) {
      setSubmitError("Reset token is missing. Please use the link sent to your email.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await authApi.resetPassword({
        token,
        newPassword,
        confirmPassword,
      });

      if (res.success) {
        setResetSuccess(true);
        setTimeout(() => {
          router.push("/login");
        }, 3000);
      } else {
        setSubmitError(res.message || "Failed to reset password. Please try again.");
      }
    } catch (err: any) {
      setSubmitError(err.message || "An error occurred while resetting your password.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="container-fluid min-vh-100 d-flex align-items-center justify-content-center py-5"
      style={{
        background: "linear-gradient(135deg, #f8fafc 0%, #eef2f6 50%, #f1f5f9 100%)",
      }}
    >
      <div
        className="card border-0 shadow-lg rounded-4 p-4 p-md-5 w-100"
        style={{
          maxWidth: "480px",
          backgroundColor: "#ffffff",
          boxShadow: "0 20px 45px -10px rgba(0, 0, 0, 0.1), 0 10px 20px -5px rgba(0, 0, 0, 0.04)",
        }}
      >
        {/* Brand Header */}
        <div className="text-center mb-4">
          <Link href="/" className="text-decoration-none">
            <h2 className="mb-1 fw-bold d-inline-block" style={{ letterSpacing: "-0.5px" }}>
              <span style={{ color: "#E30613", fontWeight: 800 }}>RS </span>
              <span
                style={{
                  background: "linear-gradient(135deg, #1e1b4b 0%, #4338ca 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  fontWeight: 800,
                  marginLeft: "6px",
                }}
              >
                Holidays
              </span>
            </h2>
          </Link>
          <p className="text-muted small mb-0">Password Recovery</p>
        </div>

        {/* 1. Loading State */}
        {verifying && (
          <div className="text-center py-4">
            <Loader2
              size={48}
              className="text-danger mx-auto mb-3 animate-spin"
              style={{ animation: "spin 1s linear infinite" }}
            />
            <h5 className="fw-bold text-dark mb-1">Verifying Reset Link</h5>
            <p className="text-muted small">Please wait while we validate your request...</p>
          </div>
        )}

        {/* 2. Token Invalid or Expired State */}
        {!verifying && !tokenValid && !resetSuccess && (
          <div className="text-center py-3">
            <div
              className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
              style={{ width: "64px", height: "64px", backgroundColor: "#fef2f2", color: "#ef4444" }}
            >
              <AlertCircle size={36} />
            </div>
            <h4 className="fw-bold text-dark mb-2">Invalid or Expired Link</h4>
            <p className="text-muted small mb-4">{verifyError}</p>
            <div className="d-flex flex-column gap-2">
              <Link
                href="/login?tab=forgot"
                className="btn text-white fw-bold py-2 rounded-pill shadow-sm"
                style={{
                  background: "linear-gradient(135deg, #E30613 0%, #2b1055 100%)",
                  border: "none",
                }}
              >
                Request New Reset Link
              </Link>
              <Link href="/login" className="btn btn-outline-secondary rounded-pill py-2 small fw-semibold">
                Back to Login
              </Link>
            </div>
          </div>
        )}

        {/* 3. Valid Token - New Password Form */}
        {!verifying && tokenValid && !resetSuccess && (
          <div>
            <div className="mb-4">
              <h4 className="fw-bold text-dark mb-1">Choose a New Password</h4>
              <p className="text-muted small mb-0">
                Resetting password for <strong>{tokenEmail}</strong>
                {tokenName ? ` (${tokenName})` : ""}.
              </p>
            </div>

            {submitError && (
              <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3 d-flex align-items-center gap-2">
                <AlertCircle size={16} className="flex-shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="d-flex flex-column">
              {/* New Password */}
              <div className="mb-3">
                <label className="form-label small fw-bold text-dark mb-1">
                  New Password (min 6 characters) <span className="text-danger">*</span>
                </label>
                <div className="position-relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    className="form-control rounded-3 py-2 px-3 pe-5"
                    placeholder="Enter new password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    style={{ fontSize: "0.95rem" }}
                  />
                  <button
                    type="button"
                    className="btn position-absolute top-50 end-0 translate-middle-y text-muted border-0 bg-transparent px-3 py-0"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                  >
                    {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="mb-4">
                <label className="form-label small fw-bold text-dark mb-1">
                  Confirm Password <span className="text-danger">*</span>
                </label>
                <input
                  type={showPassword ? "text" : "password"}
                  className="form-control rounded-3 py-2 px-3"
                  placeholder="Re-enter new password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  style={{ fontSize: "0.95rem" }}
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className="btn text-white fw-bold py-2 rounded-pill w-100 shadow-sm d-flex align-items-center justify-content-center gap-2 mb-3"
                style={{
                  background: "linear-gradient(135deg, #E30613 0%, #2b1055 100%)",
                  border: "none",
                  fontSize: "1rem",
                }}
              >
                {submitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin" style={{ animation: "spin 1s linear infinite" }} />
                    <span>Updating Password...</span>
                  </>
                ) : (
                  "Reset Password"
                )}
              </button>

              <div className="text-center">
                <Link href="/login" className="btn btn-link p-0 text-decoration-none text-muted small">
                  Cancel and return to Login
                </Link>
              </div>
            </form>
          </div>
        )}

        {/* 4. Reset Success State */}
        {resetSuccess && (
          <div className="text-center py-3">
            <div
              className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
              style={{ width: "64px", height: "64px", backgroundColor: "#ecfdf5", color: "#10b981" }}
            >
              <CheckCircle2 size={36} />
            </div>
            <h4 className="fw-bold text-dark mb-2">Password Changed!</h4>
            <p className="text-muted small mb-4">
              Your password has been reset successfully. You will be redirected to the login page shortly, or you can click below.
            </p>
            <Link
              href="/login"
              className="btn text-white fw-bold py-2 rounded-pill w-100 shadow-sm d-inline-flex align-items-center justify-content-center gap-2"
              style={{
                background: "linear-gradient(135deg, #E30613 0%, #2b1055 100%)",
                border: "none",
              }}
            >
              <span>Proceed to Login</span>
              <ArrowRight size={18} />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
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
      <ResetPasswordContent />
    </Suspense>
  );
}

