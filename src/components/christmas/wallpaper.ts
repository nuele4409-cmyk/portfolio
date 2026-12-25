/** The Christmas wallpaper (the gift inside the present), and saving it to a phone or computer. */
export const WALLPAPER = "/gift/big-nifs-christmas-wallpaper.jpg";
export const WALLPAPER_ALT = "Christmas wallpaper: Merry Christmas, a wrapped present and the Big NIFS logo in a Santa hat";
const NAME = "big-nifs-christmas-wallpaper.jpg";

/** On a phone this opens the share sheet (Save Image); elsewhere it downloads. Returns a note to show, or "" if cancelled. */
export async function saveWallpaper(): Promise<string> {
  try {
    const blob = await (await fetch(WALLPAPER)).blob();
    const file = new File([blob], NAME, { type: "image/jpeg" });
    const phone = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    if (phone && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] });
      return "Saved? Open Photos, pick it and choose “Use as Wallpaper”.";
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = NAME;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
    return "Downloaded. Set it as your wallpaper from your photos.";
  } catch (e) {
    if (e instanceof Error && e.name === "AbortError") return "";
    return "Press and hold the picture and choose Save to Photos.";
  }
}
