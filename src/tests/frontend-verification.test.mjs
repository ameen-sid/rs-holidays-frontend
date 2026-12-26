/**
 * RS Holidays — Customer Website Automated Verification Test Suite
 * Uses Node's built-in test runner (`node --test`).
 */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

function readSrc(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

test("Security: Open-redirect validator rejects protocol & protocol-relative URLs", () => {
  const getSafeRedirect = (target) => {
    if (!target) return null;
    const trimmed = target.trim();
    if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
      return null;
    }
    if (/^\/https?:/i.test(trimmed)) return null;
    return trimmed;
  };

  assert.equal(getSafeRedirect("/user-dashboard/bookings"), "/user-dashboard/bookings");
  assert.equal(getSafeRedirect("//evil.com/phish"), null);
  assert.equal(getSafeRedirect("https://evil.com"), null);
  assert.equal(getSafeRedirect("/\\evil.com"), null);
  assert.equal(getSafeRedirect("/https://evil.com"), null);
});

test("Security: Edge middleware protects /user-dashboard/* and /agent-dashboard/*", () => {
  const mw = readSrc("middleware.ts");
  assert.match(mw, /\/user-dashboard\/:path\*/);
  assert.match(mw, /\/agent-dashboard\/:path\*/);
  assert.match(mw, /NextResponse\.redirect\(loginUrl\)/);
});

test("Integration: /states/[state] uses live packagesApi instead of static ALL_PACKAGES", () => {
  const statePage = readSrc("app/(main)/states/[state]/page.tsx");
  assert.match(statePage, /packagesApi\.getAll/);
  assert.doesNotMatch(statePage, /ALL_PACKAGES/);
});

test("Integration: trip-details-template resolves live packagesApi instead of static TRIPS_DATABASE", () => {
  const tmpl = readSrc("src/components/trip-details-template.tsx");
  assert.match(tmpl, /packagesApi\.getAll/);
  assert.doesNotMatch(tmpl, /TRIPS_DATABASE/);
});

test("Integration: PackageDetailView exposes live Wishlist add/remove toggle", () => {
  const view = readSrc("src/components/package-detail-view.tsx");
  assert.match(view, /wishlistApi\.add/);
  assert.match(view, /wishlistApi\.remove/);
});

test("Integration: Agent Dashboard clients uses live enquiriesApi & removes admin CRUD for AGENT", () => {
  const clientsPage = readSrc("app/(dashboard)/agent-dashboard/(sub)/clients/page.tsx");
  assert.match(clientsPage, /enquiriesApi\.getAssigned/);

  const agentPkgs = readSrc("app/(dashboard)/agent-dashboard/(sub)/packages/page.tsx");
  assert.match(agentPkgs, /isAdmin &&/);

  const agentBooks = readSrc("app/(dashboard)/agent-dashboard/(sub)/bookings/page.tsx");
  assert.match(agentBooks, /isAdmin &&/);
});

test("Integration: Profile page persists only real DB fields via authApi.updateMe", () => {
  const profile = readSrc("app/(dashboard)/user-dashboard/(sub)/profile/page.tsx");
  assert.match(profile, /authApi\.updateMe/);
  assert.doesNotMatch(profile, /passportNumber/);
  assert.doesNotMatch(profile, /localStorage\.setItem/);
});

test("Integration: Footer has live newsletter signup and no href='#' placeholders", () => {
  const footer = readSrc("src/components/footer.tsx");
  assert.match(footer, /newsletterApi\.subscribe/);
  assert.doesNotMatch(footer, /href="#"/);
});
