"use client";

import { useEffect, useState } from "react";
import { services, site } from "@/data/portfolio";
import { dollars, naira, waHref, waNumber } from "@/lib/contact";
import { SOCIAL_LABELS, cleanUrl, type ContactSetting, type PricingSetting, type SiteMedia, type SocialKey } from "@/lib/content";
import { NO_TRACK_KEY } from "@/components/analytics/VisitTracker";
import { useAdmin } from "./AdminShell";
import { publishChanges } from "./data";
import { Btn, Card, TextInput, Toggle, UploadField } from "./ui";

export function SiteFiles() {
  const { sb } = useAdmin();
  const [media, setMedia] = useState<SiteMedia>({ portrait: { src: site.portrait.src, alt: site.portrait.alt }, resumeUrl: site.resumeUrl });
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [skipMe, setSkipMe] = useState(false);
  const [contact, setContact] = useState<ContactSetting>({});
  const [contactBusy, setContactBusy] = useState(false);
  const [contactStatus, setContactStatus] = useState("");
  // prices as typed (digits, commas allowed); "" means no price
  const [showPrices, setShowPrices] = useState(true);
  const [prices, setPrices] = useState<Record<string, { ngn: string; usd: string }>>(() =>
    Object.fromEntries(services.map((x) => [x.index, { ngn: x.ngn ? String(x.ngn) : "", usd: x.usd ? String(x.usd) : "" }])),
  );
  const [priceBusy, setPriceBusy] = useState(false);
  const [priceStatus, setPriceStatus] = useState("");

  useEffect(() => {
    sb.from("settings")
      .select("value")
      .eq("key", "media")
      .maybeSingle()
      .then(({ data }) => {
        const v = data?.value as Partial<SiteMedia> | undefined;
        // "/resume.pdf" was the starter sample, not a real upload
        if (v) setMedia((m) => ({ portrait: { ...m.portrait, ...(v.portrait ?? {}) }, resumeUrl: v.resumeUrl && v.resumeUrl !== "/resume.pdf" ? v.resumeUrl : "" }));
      });
    sb.from("settings")
      .select("value")
      .eq("key", "contact")
      .maybeSingle()
      .then(({ data }) => setContact((data?.value as ContactSetting) ?? {}));
    sb.from("settings")
      .select("value")
      .eq("key", "pricing")
      .maybeSingle()
      .then(({ data }) => {
        const v = data?.value as PricingSetting | undefined;
        if (!v) return;
        setShowPrices(v.show !== false);
        if (v.prices)
          setPrices((cur) =>
            Object.fromEntries(
              Object.entries(cur).map(([k, c]) => {
                const saved = v.prices?.[k];
                return [k, saved ? { ngn: saved.ngn ? String(saved.ngn) : "", usd: saved.usd ? String(saved.usd) : "" } : c];
              }),
            ),
          );
      });
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage only exists in the browser
      setSkipMe(Boolean(localStorage.getItem(NO_TRACK_KEY)));
    } catch {}
  }, [sb]);

  const save = async (next: SiteMedia) => {
    setMedia(next);
    setBusy(true);
    setStatus("");
    const { error } = await sb.from("settings").upsert({ key: "media", value: next });
    if (error) {
      setBusy(false);
      return setStatus(error.message);
    }
    const live = await publishChanges();
    setBusy(false);
    setStatus(live ? "Saved. It's live on the site." : "Saved. The site will catch up within the hour.");
  };

  const saveContact = async () => {
    const email = (contact.email ?? "").trim().toLowerCase();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setContactStatus("That email doesn't look right.");
    const wa = (contact.whatsapp ?? "").trim();
    if (wa && !waNumber(wa)) return setContactStatus("That WhatsApp number doesn't look right. Try 0803 123 4567 or +234 803 123 4567.");
    const next: ContactSetting = { email, whatsapp: wa };
    for (const k of Object.keys(SOCIAL_LABELS) as SocialKey[]) {
      const raw = (contact[k] ?? "").trim();
      next[k] = cleanUrl(raw && !/^https?:\/\//.test(raw) ? `https://${raw}` : raw); // drop utm/tracking params
    }
    setContact(next);
    setContactBusy(true);
    setContactStatus("");
    const { error } = await sb.from("settings").upsert({ key: "contact", value: next });
    if (error) {
      setContactBusy(false);
      return setContactStatus(error.message);
    }
    const live = await publishChanges();
    setContactBusy(false);
    setContactStatus(live ? "Saved. It's live on the site." : "Saved. The site will catch up within the hour.");
  };

  const amount = (raw: string) => {
    const digits = raw.replace(/[^\d]/g, "");
    return digits ? Number(digits) : null;
  };

  const savePrices = async () => {
    const value: PricingSetting = {
      show: showPrices,
      prices: Object.fromEntries(Object.entries(prices).map(([k, v]) => [k, { ngn: amount(v.ngn), usd: amount(v.usd) }])),
    };
    setPriceBusy(true);
    setPriceStatus("");
    const { error } = await sb.from("settings").upsert({ key: "pricing", value });
    if (error) {
      setPriceBusy(false);
      return setPriceStatus(error.message);
    }
    const live = await publishChanges();
    setPriceBusy(false);
    setPriceStatus(live ? "Saved. It's live on the site." : "Saved. The site will catch up within the hour.");
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-hand text-[24px] font-semibold text-crimson">Pinned to the cover</p>
        <h1 className="font-display text-[34px] font-semibold leading-tight">Photos &amp; files</h1>
      </div>

      <Card title="Your portrait" desc="Shown on the About page and in link previews. The home page hero uses public/images/me.jpg (a fixed, face-centred crop). A 4:5 (portrait) photo works best.">
        <div className="grid gap-4 sm:grid-cols-2">
          <UploadField label="Photo" value={media.portrait.src} folder="site" aspect="aspect-[4/5]" onChange={(src) => save({ ...media, portrait: { ...media.portrait, src: src || site.portrait.src } })} />
          <div>
            <TextInput label="Describe the photo" hint="For screen readers and search engines, e.g. “Nifemi smiling outdoors”." value={media.portrait.alt} onChange={(alt) => setMedia({ ...media, portrait: { ...media.portrait, alt } })} />
            <Btn className="mt-3" variant="ghost" busy={busy} onClick={() => save(media)}>
              Save description
            </Btn>
          </div>
        </div>
      </Card>

      <Card title="Contact & socials" desc="Every “Let's talk” button opens an email to this address, and a WhatsApp number adds a chat button. Social links show in the footer; leave one empty to hide it.">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <TextInput label="Email for clients" value={contact.email ?? ""} onChange={(email) => setContact({ ...contact, email })} />
          </div>
          <div className="sm:col-span-2">
            <TextInput
              label="WhatsApp number"
              inputMode="tel"
              hint="Shown publicly as a “Chat on WhatsApp” button. Leave empty to hide it. E.g. 0803 123 4567."
              value={contact.whatsapp ?? ""}
              onChange={(whatsapp) => setContact({ ...contact, whatsapp })}
            />
            {waNumber(contact.whatsapp) && (
              <a href={waHref(waNumber(contact.whatsapp))} target="_blank" rel="noreferrer" className="mt-1 inline-block text-[13px] font-bold text-accent underline">
                Test the link
              </a>
            )}
          </div>
          {(Object.keys(SOCIAL_LABELS) as SocialKey[]).map((k) => (
            <TextInput key={k} label={SOCIAL_LABELS[k]} hint="Full link, e.g. https://…" value={contact[k] ?? ""} onChange={(v) => setContact({ ...contact, [k]: v })} />
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Btn busy={contactBusy} onClick={saveContact}>
            Save contact details
          </Btn>
          {contactStatus && <p className="text-[14px] font-bold text-[#2F6B3A]">{contactStatus}</p>}
        </div>
      </Card>

      <Card
        title="Starting prices"
        desc="Shown on each service card as “From …”. Dollars are the big figure; naira shows underneath for clients in Nigeria. Leave both empty on a card to show “Custom quote” instead."
      >
        <Toggle label="Show prices on the site" checked={showPrices} onChange={setShowPrices} />
        <div className={showPrices ? "mt-5 space-y-5" : "mt-5 space-y-5 opacity-50"}>
          {services.map((x) => {
            const v = prices[x.index] ?? { ngn: "", usd: "" };
            const ngn = amount(v.ngn);
            const usd = amount(v.usd);
            return (
              <div key={x.index}>
                <p className="font-display text-[18px] font-semibold">
                  {x.index} · {x.name}
                </p>
                <div className="mt-2 grid gap-4 sm:grid-cols-2">
                  <TextInput
                    label="Dollars ($)"
                    inputMode="numeric"
                    hint={usd ? `Shows as “From ${dollars(usd)}”` : "Empty: no dollar price"}
                    value={v.usd}
                    onChange={(n) => setPrices({ ...prices, [x.index]: { ...v, usd: n } })}
                  />
                  <TextInput
                    label="Naira (₦), for clients in Nigeria"
                    inputMode="numeric"
                    hint={ngn ? `Shows as “From ${naira(ngn)}”` : "Empty: no naira price"}
                    value={v.ngn}
                    onChange={(n) => setPrices({ ...prices, [x.index]: { ...v, ngn: n } })}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Btn busy={priceBusy} onClick={savePrices}>
            Save prices
          </Btn>
          {priceStatus && <p className="text-[14px] font-bold text-[#2F6B3A]">{priceStatus}</p>}
        </div>
      </Card>

      <Card title="Résumé" desc="Upload a PDF to show a “Download résumé” button. With no PDF, the button becomes “Let's talk”.">
        <UploadField label="PDF" accept="application/pdf" preview="file" value={media.resumeUrl} folder="files" onChange={(url) => save({ ...media, resumeUrl: url || "" })} />
      </Card>

      <Card title="This device" desc="Visits from devices where you've signed in to the admin are never counted.">
        <Toggle
          label="Don't count my visits on this device"
          checked={skipMe}
          onChange={(v) => {
            setSkipMe(v);
            try {
              if (v) localStorage.setItem(NO_TRACK_KEY, "1");
              else localStorage.removeItem(NO_TRACK_KEY);
            } catch {}
          }}
        />
      </Card>

      {status && <p className="text-[14px] font-bold text-[#2F6B3A]">{status}</p>}
    </div>
  );
}
