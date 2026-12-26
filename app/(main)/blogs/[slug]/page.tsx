"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Calendar, User, MapPin, Eye, Tag } from "lucide-react";
import { blogsApi, BackendBlog } from "@/src/services/api";

function sanitizeBlogHtml(html: string): string {
  return String(html || "")
    .replace(/<(script|style|iframe|object|embed|applet|meta|link|base)[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<(script|style|iframe|object|embed|applet|meta|link|base)[^>]*\/?>/gi, "")
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/\b(href|src|action)\s*=\s*(['"]?)\s*(?:javascript|vbscript|data:text\/html)[^'">\s]*/gi, "$1=$2#");
}

export default function BlogDetailPage() {
  const params = useParams();
  const slug = typeof params?.slug === "string" ? params.slug : "";

  const [blog, setBlog] = useState<BackendBlog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    setError("");
    blogsApi
      .getByIdOrSlug(slug)
      .then((res) => {
        if (!active) return;
        if (res.success && res.data) {
          setBlog(res.data);
        } else {
          setError("Blog article not found.");
        }
      })
      .catch((err: any) => {
        if (active) setError(err?.message || "Unable to load this blog post.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="container py-5 text-center text-muted" style={{ minHeight: "60vh" }}>
        <div className="spinner-border text-primary mb-3" role="status" />
        <p>Loading article...</p>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="container py-5 text-center" style={{ minHeight: "60vh" }}>
        <h2 className="fw-bold mb-2">Article Not Found</h2>
        <p className="text-muted mb-4">{error || "This travel story could not be found."}</p>
        <Link href="/blogs" className="btn btn-primary rounded-pill px-4">
          Back to Travel Blogs
        </Link>
      </div>
    );
  }

  let extraImages: string[] = [];
  if (blog.images) {
    try {
      const parsed = JSON.parse(blog.images);
      if (Array.isArray(parsed)) extraImages = parsed.filter(Boolean);
    } catch {
      // ignore invalid JSON
    }
  }

  const tagsList = blog.tags
    ? blog.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  return (
    <article className="container py-5" style={{ maxWidth: 920 }}>
      <Link
        href="/blogs"
        className="d-inline-flex align-items-center gap-2 text-decoration-none fw-semibold mb-4"
        style={{ color: "#1e2170" }}
      >
        <ArrowLeft size={16} /> Back to All Blogs
      </Link>

      <div className="mb-3">
        <span className="badge bg-primary-subtle text-primary rounded-pill px-3 py-2 me-2">
          {blog.category}
        </span>
        {blog.destination && (
          <span className="badge bg-light text-dark border rounded-pill px-3 py-2">
            <MapPin size={12} className="me-1" />
            {blog.destination}
          </span>
        )}
      </div>

      <h1 className="fw-bold mb-3" style={{ color: "#1e2170" }}>
        {blog.title}
      </h1>

      <div className="d-flex flex-wrap gap-4 text-muted small mb-4 pb-3 border-bottom">
        <span className="d-inline-flex align-items-center gap-1">
          <User size={14} /> {blog.author || "RS Holidays Editorial"}
        </span>
        <span className="d-inline-flex align-items-center gap-1">
          <Calendar size={14} />
          {new Date(blog.publishedAt || blog.createdAt || Date.now()).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric",
          })}
        </span>
        <span className="d-inline-flex align-items-center gap-1">
          <Eye size={14} /> {blog.views || 0} views
        </span>
      </div>

      {blog.image && (
        <div className="mb-4 rounded-4 overflow-hidden shadow-sm">
          <img
            src={blog.image}
            alt={blog.title}
            style={{ width: "100%", maxHeight: 460, objectFit: "cover" }}
          />
        </div>
      )}

      <div
        className="blog-article-body mb-5"
        style={{ lineHeight: 1.85, fontSize: "1rem", color: "#334155" }}
        dangerouslySetInnerHTML={{ __html: sanitizeBlogHtml(blog.description) }}
      />

      {extraImages.length > 0 && (
        <div className="row g-3 mb-5">
          {extraImages.map((imgUrl, idx) => (
            <div className="col-12 col-md-6" key={idx}>
              <img
                src={imgUrl}
                alt={`${blog.title} gallery ${idx + 1}`}
                className="w-100 rounded-3 shadow-sm"
                style={{ height: 240, objectFit: "cover" }}
              />
            </div>
          ))}
        </div>
      )}

      {tagsList.length > 0 && (
        <div className="d-flex flex-wrap align-items-center gap-2 pt-3 border-top">
          <Tag size={15} className="text-muted" />
          {tagsList.map((tag, idx) => (
            <span key={idx} className="badge bg-light text-secondary border rounded-pill px-3 py-1">
              #{tag}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}
