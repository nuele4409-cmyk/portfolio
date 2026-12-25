/** The downloads inside the present, and saving an image to a phone or computer. */
export const WALLPAPER = "/gift/big-nifs-christmas-wallpaper.jpg";
export const WALLPAPER_ALT = "Christmas wallpaper: Merry Christmas, a wrapped present and the Big NIFS logo in a Santa hat";
export const CALENDAR_WALLPAPER = "/gift/big-nifs-2027-calendar-wallpaper.jpg";
export const CALENDAR_ALT = "2027 calendar phone wallpaper on the navy notebook cover: all twelve months, Make it a good one!";
export const CALENDAR_PDF = "/gift/big-nifs-2027-calendar.pdf";

const PHONE = "(hover: none) and (pointer: coarse)";

/** On a phone this opens the share sheet (Save Image); elsewhere it downloads. Returns a note to show, or "" if cancelled. */
export async function saveImage(blob: Blob, name: string): Promise<string> {
  try {
    const file = new File([blob], name, { type: blob.type || "image/jpeg" });
    if (window.matchMedia(PHONE).matches && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] });
      return "Saved? Open Photos, pick it and choose “Use as Wallpaper”.";
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
    return "Downloaded. You’ll find it in your downloads.";
  } catch (e) {
    if (e instanceof Error && e.name === "AbortError") return "";
    return "Press and hold the picture and choose Save to Photos.";
  }
}

export async function saveWallpaper(src = WALLPAPER, name = "big-nifs-christmas-wallpaper.jpg"): Promise<string> {
  try {
    return await saveImage(await (await fetch(src)).blob(), name);
  } catch {
    return "Press and hold the picture and choose Save to Photos.";
  }
}
