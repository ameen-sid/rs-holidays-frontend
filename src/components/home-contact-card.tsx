"use client";

import React, { useState, useEffect } from "react";
import { Mail, Phone, MapPin, Send, CheckCircle2, Clock } from "lucide-react";
import { useAuth } from "@/src/context/AuthContext";
import { enquiriesApi } from "@/src/services/api";
import "@/src/styles/home-contact-card.css";

export default function HomeContactCard() {
  const { user } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [enquiryCode, setEnquiryCode] = useState("");

  // Auto-prefill from logged-in user profile when available
  useEffect(() => {
    if (!user) return;
    setName((prev) => prev || user.name || "");
    setEmail((prev) => prev || user.email || "");
    setPhone((prev) => prev || user.mobile || "");
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    try {
      const res = await enquiriesApi.create({
        enquiryType: "USER_QUERY",
        customerName: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        subject: "Home Page Trip Enquiry",
        message: message.trim(),
      });
      setEnquiryCode(res.data?.enquiryCode || "");
      setSubmitted(true);
    } catch (err: any) {
      setErrorMsg(err?.message || "Unable to submit enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="home-contact-section" id="contact-us">
      <div className="container">
        <div className="home-contact-card">
          <div className="row g-4 g-lg-5 align-items-center">
            {/* Left Info Column */}
            <div className="col-12 col-lg-5">
              <span className="home-contact-eyebrow">CONTACT US</span>
              <h2 className="home-contact-heading">
                Need Help Planning Your <span>Dream Trip?</span>
              </h2>
              <p className="home-contact-desc">
                Have questions about itineraries, group departures, custom holiday packages, or bookings? Our travel specialists are here to help you every step of the way.
              </p>

              <div className="home-contact-info-list">
                <a href="mailto:hello@RSHOLIDAYS.in" className="home-contact-info-item">
                  <div className="home-contact-icon-circle red">
                    <Mail size={20} strokeWidth={2} />
                  </div>
                  <div>
                    <div className="home-contact-info-label">Email Us</div>
                    <div className="home-contact-info-value">hello@RSHOLIDAYS.in</div>
                  </div>
                </a>

                <div className="home-contact-info-item">
                  <div className="home-contact-icon-circle red">
                    <MapPin size={20} strokeWidth={2} />
                  </div>
                  <div>
                    <div className="home-contact-info-label">Visit Our Office</div>
                    <div className="home-contact-info-value">
                      Phase IV, Udyog Vihar, Sector-18, Gurugram
                    </div>
                  </div>
                </div>


              </div>
            </div>

            {/* Right Quick Contact Form Column */}
            <div className="col-12 col-lg-7">
              <div className="home-contact-form-box">
                {submitted ? (
                  <div className="home-contact-success">
                    <div className="home-contact-success-icon">
                      <CheckCircle2 size={32} strokeWidth={2.2} />
                    </div>
                    <h4 className="fw-bold mb-2" style={{ color: "#1e2170" }}>
                      Thank You, {name || "Traveler"}!
                    </h4>
                    <p className="text-muted small mb-4">
                      We have received your message{enquiryCode ? ` (Ref: ${enquiryCode})` : ""} and our travel expert will get back to you shortly at{" "}
                      <strong>{email || phone}</strong>.
                    </p>
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm rounded-pill px-4 fw-semibold"
                      onClick={() => {
                        setSubmitted(false);
                        setMessage("");
                      }}
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit}>
                    {errorMsg && (
                      <div className="alert alert-danger py-2 px-3 small mb-3" role="alert">
                        {errorMsg}
                      </div>
                    )}
                    <div className="row g-3">
                      <div className="col-12 col-md-6">
                        <label className="home-contact-label">Full Name *</label>
                        <input
                          type="text"
                          className="home-contact-input"
                          placeholder="Enter your full name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                        />
                      </div>

                      <div className="col-12 col-md-6">
                        <label className="home-contact-label">Phone Number *</label>
                        <input
                          type="tel"
                          className="home-contact-input"
                          placeholder="+91 98765 43210"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          required
                        />
                      </div>

                      <div className="col-12">
                        <label className="home-contact-label">Email Address *</label>
                        <input
                          type="email"
                          className="home-contact-input"
                          placeholder="you@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                        />
                      </div>

                      <div className="col-12">
                        <label className="home-contact-label">
                          Destination or Message *
                        </label>
                        <textarea
                          className="home-contact-input"
                          rows={3}
                          placeholder="Tell us where you'd like to travel, preferred dates, or any questions..."
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          required
                        />
                      </div>

                      <div className="col-12 mt-3">
                        <button type="submit" className="home-contact-submit-btn">
                          <span>Send Inquiry</span>
                          <Send size={16} />
                        </button>
                      </div>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
