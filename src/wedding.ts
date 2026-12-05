// Single source of truth for the wedding details, in both languages.
// The invitation page (App.tsx) and the link generator (Admin.tsx) both read from here.

export type Lang = "si" | "en";

export const WEDDING = {
  couple: {
    groom: { en: "Sajith", si: "සජිත්" },
    bride: { en: "Nimanthi", si: "නිමන්ති" },
  },
  family: {
    brideFather: { en: "Mr. K.G. Jinasena", si: "කේ.ජී. ජිනසේන මහතා" },
    brideMother: { en: "Mrs. Nimali Priyangika Kuruvita", si: "නිමාලි ප්‍රියංගිකා කුරුවිට මහත්මිය" },
    groomFather: { en: "Mr. A.G. Aberathna", si: "ඒ.ජී. අබේරත්න මහතා" },
    groomMother: { en: "Mrs. B.G.W.J. Lalani", si: "බී.ජී.ඩබ්.ජේ. ලාලනී මහත්මිය" },
  },
  date: {
    numeric: "21 . 01 . 2027",
    long: {
      en: "Thursday, 21st January 2027",
      si: "වර්ෂ 2027 ක් වූ ජනවාරි මස 21 වන බ්‍රහස්පතින්දා",
    },
    short: { en: "Thursday, 21 January 2027", si: "2027 ජනවාරි 21 බ්‍රහස්පතින්දා" },
    // Poruwa ceremony time, Sri Lanka time
    countdownTarget: "2027-01-21T09:01:00+05:30",
  },
  time: {
    poruwa: { en: "Poruwa ceremony at 9:01 a.m.", si: "පෝරුව චාරිත්‍රය පෙ.ව. 9:01 ට" },
    reception: { en: "Celebration from 9:00 a.m. to 4:00 p.m.", si: "උත්සවය පෙ.ව. 9:00 සිට ප.ව. 4:00 දක්වා" },
  },
  venue: {
    name: { en: "Vinrich Lake Resort", si: "වින්රිච් ලේක් රිසෝට්" },
    hall: { en: "Lakewood Chateau", si: "ලේක්වුඩ් ෂැටෝ ශාලාව" },
    city: { en: "Piliyandala", si: "පිළියන්දල" },
    mapQuery: "Vinrich Lake Resort, Piliyandala, Sri Lanka",
    googleMapsLink: "https://maps.app.goo.gl/uaD9N1ybWQ3Lbtq86?g_st=ic",
  },
} as const;

export const coupleNames = (lang: Lang) => `${WEDDING.couple.groom[lang]} & ${WEDDING.couple.bride[lang]}`;

const LANG_KEY = "wedding-lang";

export const getInitialLang = (): Lang => {
  const fromUrl = new URLSearchParams(window.location.search).get("lang");
  if (fromUrl === "en" || fromUrl === "si") return fromUrl;
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "en" || saved === "si") return saved;
  } catch {
    // storage unavailable (private mode) - fall through to default
  }
  return "si";
};

export const saveLang = (lang: Lang) => {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // ignore
  }
};
