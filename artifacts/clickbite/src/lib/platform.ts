export type PlatformId =
  | "youtube"
  | "article"
  | "email"
  | "linkedin"
  | "instagram"
  | "marketplace"
  | "website"
  | "unknown";

type PlatformMeta = {
  icon: string;
  label: string;
  analyzedLabel: string;
  scanAnotherLabel: string;
  placeholderTitle: string;
  placeholderColorClass: string;
};

const PLATFORM_META: Record<PlatformId, PlatformMeta> = {
  youtube: {
    icon: "▶",
    label: "YouTube Video",
    analyzedLabel: "Analyzed Video",
    scanAnotherLabel: "Scan another video",
    placeholderTitle: "Video Analyzed",
    placeholderColorClass: "bg-red-100 text-red-600",
  },
  article: {
    icon: "📰",
    label: "News Article",
    analyzedLabel: "Analyzed Article",
    scanAnotherLabel: "Scan another article",
    placeholderTitle: "Article Analyzed",
    placeholderColorClass: "bg-blue-100 text-blue-600",
  },
  email: {
    icon: "✉",
    label: "Email",
    analyzedLabel: "Analyzed Email",
    scanAnotherLabel: "Scan another email",
    placeholderTitle: "Email Content Analyzed",
    placeholderColorClass: "bg-sky-100 text-sky-600",
  },
  linkedin: {
    icon: "💼",
    label: "LinkedIn Post",
    analyzedLabel: "Analyzed Post",
    scanAnotherLabel: "Scan another post",
    placeholderTitle: "LinkedIn Post Analyzed",
    placeholderColorClass: "bg-indigo-100 text-indigo-600",
  },
  instagram: {
    icon: "📷",
    label: "Instagram Reel",
    analyzedLabel: "Analyzed Reel",
    scanAnotherLabel: "Scan another reel",
    placeholderTitle: "Instagram Reel Analyzed",
    placeholderColorClass: "bg-pink-100 text-pink-600",
  },
  marketplace: {
    icon: "🛒",
    label: "Product Listing",
    analyzedLabel: "Analyzed Product",
    scanAnotherLabel: "Scan another product",
    placeholderTitle: "Product Listing Analyzed",
    placeholderColorClass: "bg-amber-100 text-amber-700",
  },
  website: {
    icon: "🌐",
    label: "Blog/Website",
    analyzedLabel: "Analyzed Blog",
    scanAnotherLabel: "Scan another blog",
    placeholderTitle: "Page Analyzed",
    placeholderColorClass: "bg-teal-100 text-teal-700",
  },
  unknown: {
    icon: "🌐",
    label: "Blog/Website",
    analyzedLabel: "Analyzed Item",
    scanAnotherLabel: "Scan another URL",
    placeholderTitle: "Content Analyzed",
    placeholderColorClass: "bg-gray-100 text-gray-700",
  },
};

export function getPlatformMeta(platform?: string) {
  const key = (platform || "unknown") as PlatformId;
  return PLATFORM_META[key] || PLATFORM_META.unknown;
}

export function getPlatformTitle(platform?: string, title?: string, body?: string) {
  const cleanedTitle = (title || "").trim();
  const cleanedBody = (body || "").trim();
  if (cleanedTitle) return cleanedTitle;

  switch (platform) {
    case "email":
      return "Email Content Analyzed";
    case "linkedin":
      return cleanedBody.slice(0, 60) || "LinkedIn Post Analyzed";
    case "instagram":
      return cleanedBody.slice(0, 60) || "Instagram Reel Analyzed";
    case "marketplace":
      return cleanedBody.slice(0, 60) || "Product Listing Analyzed";
    case "article":
      return cleanedBody.slice(0, 60) || "News Article Analyzed";
    case "website":
      return cleanedBody.slice(0, 60) || "Blog Page Analyzed";
    case "youtube":
      return "Video Analyzed";
    default:
      return "Content Analyzed";
  }
}
