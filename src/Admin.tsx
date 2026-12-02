import React, { useEffect, useState } from "react";
import { Link2, Copy, Check, MessageSquareText } from "lucide-react";
import { PREFIX_OPTIONS, buildGuestLink, displayName, type PrefixKey } from "./guestLink";
import { WEDDING } from "./wedding";

const GROOM = WEDDING.couple.groom.en;
const BRIDE = WEDDING.couple.bride.en;

const greeting = (name: string) => `Dear ${name} ❤️`;

const buildMessage = (name: string, link: string) =>
  `${greeting(name)}

With joyful hearts, we warmly invite you to celebrate one of the most special days of our lives as we begin our journey together.

Please view our wedding invitation and all the event details through the link below 🌐:

${link}

Your presence would truly mean the world to us, and we would be honored to celebrate this beautiful moment together.

With love,
❤️ ${GROOM} & ${BRIDE}`;

type Generated = { link: string; name: string; message: string };

export default function Admin() {
  const [prefix, setPrefix] = useState<PrefixKey>("mr");
  const [guestName, setGuestName] = useState("");
  const [generated, setGenerated] = useState<Generated | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2000);
    return () => clearTimeout(id);
  }, [toast]);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;

    const name = displayName(prefix, guestName);
    const link = buildGuestLink(window.location.origin, prefix, guestName);
    setGenerated({ link, name, message: buildMessage(name, link) });
  };

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for browsers that block the async clipboard API
      const area = document.createElement("textarea");
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setToast(label);
  };

  const field =
    "w-full rounded-[10px] border border-[#b98a2f]/45 bg-[#fcf8ee] px-4 py-3 text-[#5a4a33] placeholder:text-[#b9a888] focus:border-[#8c6420] focus:outline-none focus:ring-1 focus:ring-[#b98a2f]/40 transition-colors";
  const label = "text-[0.9rem] font-semibold text-[#8c6420]";

  return (
    <div
      className="h-[100dvh] overflow-y-auto px-4 py-12"
      style={{ background: "rgba(237, 223, 184, 0.4)", fontFamily: "'Abhaya Libre', Arial, sans-serif" }}
    >
      <div className="mx-auto max-w-xl rounded-[28px] bg-gradient-to-b from-[#e7cf8c] via-[#b98a2f] to-[#8c6420] p-[1.5px] shadow-[0_40px_80px_-40px_rgba(120,86,30,0.6)]">
        <div className="rounded-[26.5px] bg-[#fcf8ee] p-6 md:p-10">
          <h1
            className="flex items-center justify-center gap-2 text-sm font-semibold uppercase tracking-[0.34em] text-[#8c6420]"
            style={{ fontFamily: "'Montserrat', Arial, sans-serif" }}
          >
            <Link2 className="h-5 w-5 text-[#b98a2f]" />
            Invitation Link Generator
          </h1>
          <p className="mb-8 mt-2 text-center text-[#8a7a60]">
            {GROOM} &amp; {BRIDE}
          </p>

          <form onSubmit={handleGenerate} className="space-y-5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="prefix" className={label}>
                Select Prefix
              </label>
              <select
                id="prefix"
                value={prefix}
                onChange={(e) => setPrefix(e.target.value as PrefixKey)}
                className={field}
              >
                {PREFIX_OPTIONS.map((option) => (
                  <option key={option.key} value={option.key}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="guest-name" className={label}>
                Guest Name
              </label>
              <input
                id="guest-name"
                type="text"
                placeholder="e.g. Sanjaya"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className={field}
                required
              />
              {guestName.trim() && (
                <p className="text-sm text-[#8a7a60]">
                  Greeting: <span className="font-semibold text-[#8c6420]">{greeting(displayName(prefix, guestName))}</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={!guestName.trim()}
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-br from-[#b98a2f] to-[#8c6420] py-4 text-[1.02rem] font-bold text-[#fdf8ec] shadow-[0_14px_30px_-12px_rgba(120,86,30,0.6)] transition-transform duration-200 hover:-translate-y-0.5 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
            >
              <MessageSquareText className="h-4 w-4" />
              Generate Link
            </button>
          </form>

          {generated && (
            <div className="mt-8 space-y-4">
              <div>
                <p className={label}>Invitation link</p>
                <a
                  href={generated.link}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1.5 block break-all rounded-[10px] border border-[#b98a2f]/35 bg-white/70 px-4 py-3 text-[#8c6420] underline underline-offset-4"
                >
                  {generated.link}
                </a>
              </div>

              <div>
                <p className={label}>Message preview</p>
                <pre
                  className="mt-1.5 whitespace-pre-wrap break-words rounded-2xl border border-[#b98a2f]/35 bg-white/70 p-5 text-[0.95rem] leading-[1.8] text-[#5a4a33]"
                  style={{ fontFamily: "inherit" }}
                >
                  {generated.message}
                </pre>
              </div>
            </div>
          )}

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={!generated}
              onClick={() => generated && copy(generated.link, "Link copied!")}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#b98a2f]/50 px-5 py-3 font-semibold text-[#8c6420] transition-colors hover:bg-[#b98a2f]/10 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
            >
              <Copy className="h-4 w-4" />
              Copy Link Only
            </button>
            <button
              type="button"
              disabled={!generated}
              onClick={() => generated && copy(generated.message, "Message copied!")}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-br from-[#b98a2f] to-[#8c6420] px-5 py-3 font-semibold text-[#fdf8ec] shadow-[0_10px_20px_-12px_rgba(120,86,30,0.7)] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
            >
              <Copy className="h-4 w-4" />
              Copy Full Message
            </button>
          </div>
        </div>
      </div>

      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-6 left-1/2 z-50 -translate-x-1/2 transition-all duration-300 ${
          toast ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
        }`}
      >
        <span className="inline-flex items-center gap-2 rounded-full bg-[#3a2a14] px-5 py-2.5 text-sm font-semibold text-[#f3dfa6] shadow-lg">
          <Check className="h-4 w-4" />
          {toast}
        </span>
      </div>
    </div>
  );
}
