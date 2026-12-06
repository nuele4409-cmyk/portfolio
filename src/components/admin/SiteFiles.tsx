"use client";

import { useEffect, useState } from "react";
import { site } from "@/data/portfolio";
import type { SiteMedia } from "@/lib/content";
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

  useEffect(() => {
    sb.from("settings")
      .select("value")
      .eq("key", "media")
      .maybeSingle()
      .then(({ data }) => {
        const v = data?.value as Partial<SiteMedia> | undefined;
        if (v) setMedia((m) => ({ portrait: { ...m.portrait, ...(v.portrait ?? {}) }, resumeUrl: v.resumeUrl || m.resumeUrl }));
      });
    try {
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

  return (
    <div className="space-y-6">
      <div>
        <p className="font-hand text-[24px] font-semibold text-crimson">Pinned to the cover</p>
        <h1 className="font-display text-[34px] font-semibold leading-tight">Photos &amp; files</h1>
      </div>

      <Card title="Your portrait" desc="Shown in the hero and on the About page. A 4:5 (portrait) photo works best.">
        <div className="grid gap-4 sm:grid-cols-2">
          <UploadField label="Photo" value={media.portrait.src} folder="site" aspect="aspect-[4/5]" onChange={(src) => save({ ...media, portrait: { ...media.portrait, src: src || site.portrait.src } })} />
          <div>
            <TextInput label="Describe the photo" hint="For screen readers and search engines, e.g. “Jordan smiling at a desk”." value={media.portrait.alt} onChange={(alt) => setMedia({ ...media, portrait: { ...media.portrait, alt } })} />
            <Btn className="mt-3" variant="ghost" busy={busy} onClick={() => save(media)}>
              Save description
            </Btn>
          </div>
        </div>
      </Card>

      <Card title="Résumé" desc="The PDF behind every “Download resume” button.">
        <UploadField label="PDF" accept="application/pdf" preview="file" value={media.resumeUrl} folder="files" onChange={(url) => save({ ...media, resumeUrl: url || site.resumeUrl })} />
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
