import Link from "next/link";

export default function NotFound() {
  return (
    <div
      className="container d-flex flex-column align-items-center justify-content-center text-center py-5"
      style={{ minHeight: "65vh" }}
    >
      <span className="badge bg-danger-subtle text-danger rounded-pill px-3 py-2 mb-3">
        404 — Page Not Found
      </span>
      <h1 className="fw-bold mb-2" style={{ color: "#1e2170" }}>
        Looks like you wandered off the map
      </h1>
      <p className="text-muted mb-4" style={{ maxWidth: 460 }}>
        The destination or page you are looking for might have been moved or is no longer available.
      </p>
      <div className="d-flex gap-3">
        <Link href="/" className="btn btn-primary rounded-pill px-4 fw-semibold">
          Go Home
        </Link>
        <Link href="/packages" className="btn btn-outline-primary rounded-pill px-4 fw-semibold">
          Browse Packages
        </Link>
      </div>
    </div>
  );
}
