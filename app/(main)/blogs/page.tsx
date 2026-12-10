'use client'
import React, { useMemo, useState, useEffect } from "react";
import {
  Sparkles,
  ArrowUpRight,
  Plane,
  LayoutGrid,
  MapPin,
  Mountain,
  Users,
  Wallet,
  Calendar,
  Landmark,
  Heart,
  Compass,
  AlertTriangle,
  PenLine,
} from "lucide-react";
import "@/src/styles/blogs.css";
import { blogsApi, BackendBlog } from "@/src/services/api";

// Helper to parse images JSON string
function parseImages(raw?: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.filter(Boolean);
  } catch {/* not json */ }
  // fallback: comma-separated
  return raw.split(",").map(s => s.trim()).filter(Boolean);
}

// Format date nicely
function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "";
  try {
    return new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return dateStr;
  }
}

// Estimate read time from description length
function estimateReadTime(description?: string): string {
  if (!description) return "2 min read";
  const words = description.trim().split(/\s+/).length;
  const mins = Math.max(1, Math.round(words / 200));
  return `${mins} min read`;
}

const ALL_CATEGORY = "All";
const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=900&q=85";

const Blogs = () => {
  const [posts, setPosts] = useState<BackendBlog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState(ALL_CATEGORY);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const LIMIT = 12;

  // Fetch from API
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const params: Record<string, any> = {
          status: "PUBLISHED",
          limit: LIMIT,
          page,
        };
        if (search.trim()) params.search = search.trim();
        if (activeCategory !== ALL_CATEGORY) params.category = activeCategory;

        const res = await blogsApi.getAll(params);
        if (!cancelled) {
          setPosts(Array.isArray(res.data) ? res.data : []);
          if (res.pagination) setTotalPages(res.pagination.totalPages || 1);
        }
      } catch (err: any) {
        if (!cancelled) setError(err.message || "Failed to load blog posts");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [activeCategory, search, page]);

  // Collect categories dynamically
  const categories = useMemo(() => {
    const cats = new Set(posts.map(p => p.category).filter(Boolean));
    return [ALL_CATEGORY, ...Array.from(cats)];
  }, [posts]);

  const featuredPost = posts.find(p => p.featured) ?? posts[0];
  const listPosts = posts.filter(p => p !== featuredPost);

  const handleSearchChange = (val: string) => {
    setSearch(val);
    setPage(1);
  };
  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
    setPage(1);
  };

  return (
    <main className="blogs-page">
      {/* ================= HERO ================= */}
      <section className="blogs-hero">
        <div className="blogs-hero-orb blogs-orb-one"></div>
        <div className="blogs-hero-orb blogs-orb-two"></div>

        <div className="container position-relative">
          <div className="row align-items-center g-5">
            <div className="col-lg-5">
              <div className="blogs-eyebrow">
                <span></span>
                THE RS HOLIDAYS BLOG
              </div>

              <h1 className="blogs-hero-title">
                Stories that
                <span> inspire your</span>
                <strong> next journey.</strong>
              </h1>

              <p className="blogs-hero-description">
                Travel inspiration, destination guides, useful tips and real
                stories to help you explore the world better.
              </p>

              <div className="blogs-hero-actions d-flex flex-wrap gap-3">
                <a href="#latest-blogs" className="blogs-primary-btn">
                  Explore Stories
                  <span>→</span>
                </a>

                <div className="blogs-weekly-note">
                  <span className="blogs-note-icon"><Sparkles size={15} /></span>
                  New stories every week
                </div>
              </div>

              <div className="blogs-hero-stats">
                <div>
                  <strong>{posts.length > 0 ? `${posts.length}+` : "100+"}</strong>
                  <span>Travel Stories</span>
                </div>

                <div className="blogs-stat-divider"></div>

                <div>
                  <strong>{categories.length > 1 ? `${categories.length - 1}+` : "25+"}</strong>
                  <span>Categories</span>
                </div>

                <div className="blogs-stat-divider"></div>

                <div>
                  <strong>10K+</strong>
                  <span>Readers</span>
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="blogs-featured-hero">
                <img
                  src={featuredPost?.image || FALLBACK_IMAGE}
                  alt={featuredPost?.title || "Featured travel story - RS Holidays"}
                />

                <div className="blogs-featured-badge">
                  <span>●</span>
                  Featured Story
                </div>

                {featuredPost && (
                  <div className="blogs-featured-overlay">
                    <span className="blogs-post-category">
                      {featuredPost.category?.toUpperCase() || "TRAVEL STORY"}
                    </span>

                    <h2>{featuredPost.title}</h2>

                    <p>
                      {featuredPost.description?.slice(0, 120)}
                      {(featuredPost.description?.length ?? 0) > 120 ? "..." : ""}
                    </p>

                    <a href={`/blogs/${featuredPost.slug}`}>
                      Read Story
                      <ArrowUpRight size={16} />
                    </a>
                  </div>
                )}

                <div className="blogs-flight-path">
                  <Plane size={18} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SEARCH ================= */}
      <section className="blogs-discovery-section">
        <div className="container">
          <div className="blogs-discovery-box">
            <div className="row align-items-center g-3">
              <div className="col-lg-4">
                <span className="blogs-small-label">DISCOVER STORIES</span>
                <h3>What do you want to explore?</h3>
              </div>

              <div className="col-lg-8">
                <div className="blogs-search-wrap">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>

                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search destinations, travel tips, adventures..."
                    value={search}
                    onChange={(e) => handleSearchChange(e.target.value)}
                  />

                  {search && (
                    <button
                      type="button"
                      className="blogs-search-clear"
                      onClick={() => handleSearchChange("")}
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= CATEGORIES ================= */}
      <section className="blogs-category-section">
        <div className="container">
          <div className="blogs-category-scroll">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={`blogs-category-btn ${activeCategory === category ? "active" : ""}`}
                onClick={() => handleCategoryChange(category)}
              >
                {category === "All" && <LayoutGrid size={14} />}
                {category === "Destinations" && <MapPin size={14} />}
                {category === "Travel Tips" && <Sparkles size={14} />}
                {category === "Adventure" && <Mountain size={14} />}
                {category === "Family Trips" && <Users size={14} />}
                {category === "Budget Travel" && <Wallet size={14} />}
                {category === "Weekend Getaways" && <Calendar size={14} />}
                {category === "Destination Guide" && <MapPin size={14} />}
                {category === "Heritage & Culture" && <Landmark size={14} />}
                {category === "Luxury Travel" && <Sparkles size={14} />}
                {category === "Honeymoon" && <Heart size={14} />}
                {category === "Solo Travel" && <Compass size={14} />}
                {category === "All" ? "All Stories" : category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FEATURED ARTICLES (only on All / no search) ================= */}
      {activeCategory === ALL_CATEGORY && !search && !loading && posts.length > 0 && (
        <section className="blogs-featured-section">
          <div className="container">
            <div className="blogs-section-heading">
              <div>
                <span className="blogs-small-label">HANDPICKED FOR YOU</span>
                <h2>Featured Stories</h2>
              </div>

              <a href="#latest-blogs">
                View all stories <span>→</span>
              </a>
            </div>

            <div className="row g-4">
              {featuredPost && (
                <div className="col-lg-7">
                  <article className="blogs-main-feature">
                    <div className="blogs-main-feature-image">
                      <img
                        src={featuredPost.image || FALLBACK_IMAGE}
                        alt={`${featuredPost.title} - RS Holidays Travel Blog`}
                        onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_IMAGE; }}
                      />

                      <span className="blogs-editor-badge">
                        Editor&apos;s Pick
                      </span>
                    </div>

                    <div className="blogs-main-feature-content">
                      <div className="blogs-card-meta">
                        <span>{featuredPost.category}</span>
                        <span>•</span>
                        <span>{estimateReadTime(featuredPost.description)}</span>
                      </div>

                      <h3>{featuredPost.title}</h3>

                      <p>{featuredPost.description?.slice(0, 200)}{(featuredPost.description?.length ?? 0) > 200 ? "..." : ""}</p>

                      <div className="blogs-feature-bottom">
                        <span>{formatDate(featuredPost.publishedAt || featuredPost.createdAt)}</span>

                        <a href={`/blogs/${featuredPost.slug}`} aria-label="Read article">
                          →
                        </a>
                      </div>
                    </div>
                  </article>
                </div>
              )}

              <div className="col-lg-5">
                <div className="blogs-feature-list">
                  {listPosts.slice(0, 3).map((post, index) => (
                    <article className="blogs-feature-list-item" key={post.id}>
                      <div className="blogs-feature-number">
                        0{index + 1}
                      </div>

                      <div className="blogs-list-thumbnail">
                        <img
                          src={post.image || FALLBACK_IMAGE}
                          alt={`${post.title} - ${post.category}`}
                          loading="lazy"
                          onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_IMAGE; }}
                        />
                      </div>

                      <div className="blogs-list-content">
                        <span>{post.category}</span>

                        <h4>{post.title}</h4>

                        <div>
                          {estimateReadTime(post.description)} · {formatDate(post.publishedAt || post.createdAt)}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ================= LATEST BLOGS ================= */}
      <section className="blogs-latest-section" id="latest-blogs">
        <div className="container">
          <div className="blogs-section-heading">
            <div>
              <span className="blogs-small-label">
                {activeCategory === ALL_CATEGORY
                  ? "LATEST FROM THE JOURNAL"
                  : activeCategory.toUpperCase()}
              </span>

              <h2>
                {search
                  ? "Search Results"
                  : activeCategory === ALL_CATEGORY
                    ? "Latest Travel Stories"
                    : `${activeCategory} Stories`}
              </h2>
            </div>

            <div className="blogs-result-count">
              {loading ? "Loading..." : `${posts.length} ${posts.length === 1 ? "article" : "articles"}`}
            </div>
          </div>

          {/* Error state */}
          {error && (
            <div className="alert alert-warning text-center rounded-3 py-4">
              <div className="d-inline-flex text-warning mb-1"><AlertTriangle size={34} /></div>
              <h5 className="mt-2">Could not load blog posts</h5>
              <p className="text-muted small mb-3">{error}</p>
              <button
                className="blogs-primary-btn border-0"
                onClick={() => setPage(1)}
              >
                Retry
              </button>
            </div>
          )}

          {/* Loading skeleton */}
          {loading && !error && (
            <div className="row g-4">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div className="col-md-6 col-xl-4" key={i}>
                  <div className="blogs-article-card h-100 placeholder-glow">
                    <div className="blogs-card-image placeholder" style={{ height: "200px", background: "#f1f5f9", borderRadius: "12px 12px 0 0" }} />
                    <div className="blogs-card-body">
                      <span className="placeholder col-4 mb-2 d-block" style={{ height: "16px", background: "#e2e8f0" }} />
                      <span className="placeholder col-8 mb-2 d-block" style={{ height: "20px", background: "#e2e8f0" }} />
                      <span className="placeholder col-12 d-block" style={{ height: "16px", background: "#e2e8f0" }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Posts grid */}
          {!loading && !error && posts.length > 0 && (
            <div className="row g-4">
              {posts.map((post, index) => (
                <div className="col-md-6 col-xl-4" key={post.id}>
                  <article className="blogs-article-card h-100">
                    <div className="blogs-card-image">
                      <img
                        src={post.image || FALLBACK_IMAGE}
                        alt={`${post.title} - ${post.category} Travel Story`}
                        loading="lazy"
                        onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_IMAGE; }}
                      />

                      <span className="blogs-image-category">
                        {post.category}
                      </span>

                      <span className="blogs-card-index">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <div className="blogs-card-body">
                      <div className="blogs-card-meta">
                        <span>{estimateReadTime(post.description)}</span>
                        <span>•</span>
                        <span>{formatDate(post.publishedAt || post.createdAt)}</span>
                      </div>

                      <h3>{post.title}</h3>

                      <p>
                        {post.description?.slice(0, 140)}
                        {(post.description?.length ?? 0) > 140 ? "..." : ""}
                      </p>

                      {post.author && (
                        <div className="d-flex align-items-center gap-2 mb-2" style={{ fontSize: "0.8rem", color: "#64748b" }}>
                          <PenLine size={13} />
                          <span>{post.author}</span>
                          {post.destination && (
                            <>
                              <span>·</span>
                              <span className="d-inline-flex align-items-center gap-1">
                                <MapPin size={13} /> {post.destination}
                              </span>
                            </>
                          )}
                        </div>
                      )}

                      <a
                        href={`/blogs/${post.slug}`}
                        className="blogs-read-link"
                      >
                        Read Article
                        <span>→</span>
                      </a>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && posts.length === 0 && (
            <div className="blogs-no-results">
              <div className="blogs-no-results-icon"><Plane size={34} /></div>

              <h3>No stories found</h3>

              <p>
                {search
                  ? `No blog posts matching "${search}".`
                  : activeCategory !== ALL_CATEGORY
                    ? `No posts in the "${activeCategory}" category yet.`
                    : "No blog posts published yet. Check back soon!"}
              </p>

              <button
                type="button"
                className="blogs-primary-btn border-0"
                onClick={() => {
                  handleSearchChange("");
                  handleCategoryChange(ALL_CATEGORY);
                }}
              >
                Show All Stories
              </button>
            </div>
          )}

          {/* Pagination */}
          {!loading && !error && totalPages > 1 && (
            <div className="d-flex justify-content-center align-items-center gap-2 mt-5 flex-wrap">
              <button
                className="blogs-category-btn"
                disabled={page <= 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
              >
                ← Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  className={`blogs-category-btn ${page === p ? "active" : ""}`}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              ))}
              <button
                className="blogs-category-btn"
                disabled={page >= totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              >
                Next →
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="blogs-newsletter-section">
        <div className="container">
          <div className="blogs-newsletter">
            <div className="blogs-newsletter-decoration blogs-deco-left">
              <Plane size={38} />
            </div>

            <div className="blogs-newsletter-content">
              <span>YOUR NEXT ADVENTURE STARTS HERE</span>

              <h2>
                Get travel inspiration
                <br />
                straight to your <em>inbox.</em>
              </h2>

              <p>
                Destination ideas, travel tips and new stories — delivered
                without the noise.
              </p>
            </div>

            <form
              className="blogs-newsletter-form"
              onSubmit={(e) => e.preventDefault()}
            >
              <div>
                <input
                  type="email"
                  className="form-control"
                  placeholder="Enter your email address"
                />

                <button type="submit">
                  Subscribe
                  <span>→</span>
                </button>
              </div>

            </form>

            <div className="blogs-newsletter-decoration blogs-deco-right">
              · · ·
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Blogs;
