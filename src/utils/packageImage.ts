/**
 * Resolves the best matching local image in /public/images for any backend package
 * based on its packageName, state, country, and category flags.
 */
export function getPackageImage(pkg: {
  packageName?: string;
  state?: string;
  country?: string;
  toPlace?: string;
  images?: string | string[] | null;
  isRomantic?: boolean;
  isLuxury?: boolean;
  isDevine?: boolean;
  isHeritage?: boolean;
}): string {
  // Prefer actual uploaded package images when present
  if (pkg.images) {
    if (Array.isArray(pkg.images) && pkg.images.length > 0 && pkg.images[0]) {
      return pkg.images[0];
    }
    if (typeof pkg.images === "string" && pkg.images.trim()) {
      try {
        const parsed = JSON.parse(pkg.images);
        if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0] === "string" && parsed[0]) {
          return parsed[0];
        }
      } catch {
        if (pkg.images.startsWith("http") || pkg.images.startsWith("/")) {
          return pkg.images;
        }
      }
    }
  }

  const text = `${pkg.packageName || ""} ${pkg.state || ""} ${pkg.country || ""} ${pkg.toPlace || ""}`.toLowerCase();

  // International destinations
  if (text.includes("bali")) return "/images/bali.png";
  if (text.includes("maldives")) return "/images/maldives.png";
  if (text.includes("dubai") || text.includes("uae")) return "/images/dubai.png";
  if (text.includes("vietnam") || text.includes("hoi an") || text.includes("hanoi")) return "/images/vietnam.png";
  if (text.includes("krabi") || text.includes("phuket") || text.includes("koh samui") || text.includes("thailand"))
    return "/images/thailand.png";
  if (text.includes("paris") || text.includes("switzerland") || text.includes("france"))
    return "/images/romantic-paris.jpg";
  if (text.includes("singapore") || text.includes("malaysia") || text.includes("langkawi"))
    return "/images/singapore.png";
  if (text.includes("norway") || text.includes("fjord") || text.includes("arctic") || text.includes("new zealand"))
    return "/images/newzealand.png";
  if (text.includes("seychelles") || text.includes("philippines") || text.includes("palawan") || text.includes("sri lanka"))
    return "/images/romantic-beach.jpg";
  if (text.includes("bhutan") || text.includes("azerbaijan") || text.includes("baku") || text.includes("cambodia"))
    return "/images/romantic-international.jpg";

  // Domestic destinations
  if (text.includes("kashmir") || text.includes("srinagar") || text.includes("gulmarg") || text.includes("pahalgam"))
    return "/images/kashmir-paradise.png";
  if (text.includes("kerala") || text.includes("munnar") || text.includes("alappuzha") || text.includes("kochi"))
    return "/images/kerala-backpacking.png";
  if (text.includes("gangtok") || text.includes("lachung") || text.includes("sikkim"))
    return "/images/sikkim.png";
  if (text.includes("ooty") || text.includes("kodaikanal") || text.includes("coorg"))
    return "/images/ooty-coorg-escape.png";
  if (text.includes("udaipur") || text.includes("maharajas") || text.includes("palace on wheels"))
    return "/images/udaipur-kumbhalgarh.png";
  if (text.includes("jaisalmer") || text.includes("rajasthan"))
    return "/images/rajasthan-backpacking.png";
  if (text.includes("goa") || text.includes("andaman") || text.includes("port blair") || text.includes("lakshadweep") || text.includes("cordelia"))
    return "/images/romantic-beach.jpg";
  if (text.includes("deccan odyssey") || text.includes("golden chariot") || text.includes("karnataka") || text.includes("maharashtra"))
    return "/images/romantic-royal.jpg";
  if (text.includes("ganga vilas") || text.includes("bengal") || text.includes("charaidew") || text.includes("assam") || text.includes("kaziranga"))
    return "/images/meghalaya-backpacking.png";
  if (text.includes("tehri")) return "/images/auli-joshimath-trip.png";
  if (text.includes("char dham") || text.includes("do dham") || text.includes("kedarnath") || text.includes("badrinath"))
    return "/images/chopta-deoriatal-trek.png";
  if (text.includes("ladakh") || text.includes("leh")) return "/images/manali-leh-srinagar.png";
  if (text.includes("spiti")) return "/images/winter-spiti.png";
  if (text.includes("himachal") || text.includes("manali")) return "/images/himachal-explorer.png";

  // Category fallbacks
  if (pkg.isLuxury) return "/images/romantic-royal.jpg";
  if (pkg.isRomantic) return "/images/romantic-hero.jpg";
  if (pkg.isDevine) return "/images/valley-of-flowers.png";
  if (pkg.isHeritage) return "/images/udaipur-kumbhalgarh.png";
  return "/images/kheerganga-trek.png";
}
