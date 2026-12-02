// Personalised guest links: {origin}/{guestName}?p={prefix}
// "Dear" is the default and is left out of the URL, so a plain {origin}/Sanjaya also works.

import type { Lang } from "./wedding";

export type PrefixKey = "mr" | "mrs" | "miss" | "mrmrs" | "family" | "dear";

export const PREFIX_OPTIONS: { key: PrefixKey; label: string }[] = [
  { key: "mr", label: "Mr." },
  { key: "mrs", label: "Mrs." },
  { key: "miss", label: "Miss" },
  { key: "mrmrs", label: "Mr. & Mrs." },
  { key: "family", label: "Family" },
  { key: "dear", label: "Dear" },
];

const isPrefixKey = (value: string | null): value is PrefixKey =>
  PREFIX_OPTIONS.some((option) => option.key === value);

/**
 * The guest's name combined with their prefix. Never contains "Dear":
 * the greeting adds "Dear" itself, so the Dear option just returns the bare name.
 */
export const displayName = (prefix: PrefixKey, name: string, lang: Lang = "en") => {
  const n = name.trim().replace(/\s+/g, " ");
  if (lang === "si") {
    switch (prefix) {
      case "mr":
        return `${n} මහතා`;
      case "mrs":
        return `${n} මහත්මිය`;
      case "miss":
        return `${n} මෙනවිය`;
      case "mrmrs":
        return `${n} මහතා සහ මහත්මිය`;
      case "family":
        return `${n} ඇතුළු පවුලේ සැම`;
      default:
        return n;
    }
  }
  switch (prefix) {
    case "mr":
      return `Mr. ${n}`;
    case "mrs":
      return `Mrs. ${n}`;
    case "miss":
      return `Miss ${n}`;
    case "mrmrs":
      return `Mr. & Mrs. ${n}`;
    case "family":
      return `${n} and Family`;
    default:
      return n;
  }
};

export const buildGuestLink = (origin: string, prefix: PrefixKey, name: string) => {
  const path = encodeURIComponent(name.trim().replace(/\s+/g, " "));
  return prefix === "dear" ? `${origin}/${path}` : `${origin}/${path}?p=${prefix}`;
};

/** Reads the guest from the current URL, or null on the plain (non-personalised) invitation. */
export const readGuestFromLocation = (): { name: string; prefix: PrefixKey } | null => {
  const raw = window.location.pathname.replace(/^\/+|\/+$/g, "");
  if (!raw || raw.includes("/")) return null;

  let name: string;
  try {
    name = decodeURIComponent(raw).trim();
  } catch {
    return null;
  }
  if (!name || name.toLowerCase() === "admin" || name.toLowerCase() === "index.html") return null;

  const p = new URLSearchParams(window.location.search).get("p");
  return { name, prefix: isPrefixKey(p) ? p : "dear" };
};
