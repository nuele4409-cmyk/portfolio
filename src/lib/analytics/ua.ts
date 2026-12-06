/** Tiny user-agent reader: enough for "device / browser / system" breakdowns, no dependency. */
export const BOT_RE =
  /bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|headless|lighthouse|pagespeed|pingdom|uptime|monitor|curl|wget|python|axios|node-fetch|go-http|java\/|vercel/i;

export function readUA(ua: string, width?: number) {
  const device = /iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))
    ? "Tablet"
    : /Mobi|iPhone|iPod|Android|Windows Phone/i.test(ua)
      ? "Mobile"
      : width && width < 700
        ? "Mobile"
        : "Desktop";

  const browser = /Instagram/i.test(ua)
    ? "Instagram app"
    : /FBAN|FBAV/i.test(ua)
      ? "Facebook app"
      : /LinkedInApp/i.test(ua)
        ? "LinkedIn app"
        : /Twitter|X-Twitter/i.test(ua)
          ? "X app"
          : /Edg\//i.test(ua)
            ? "Edge"
            : /OPR\/|Opera/i.test(ua)
              ? "Opera"
              : /SamsungBrowser/i.test(ua)
                ? "Samsung Internet"
                : /CriOS|Chrome\//i.test(ua)
                  ? "Chrome"
                  : /FxiOS|Firefox\//i.test(ua)
                    ? "Firefox"
                    : /Safari\//i.test(ua)
                      ? "Safari"
                      : "Other";

  const os = /iPhone|iPad|iPod|iOS/i.test(ua)
    ? "iOS"
    : /Android/i.test(ua)
      ? "Android"
      : /CrOS/i.test(ua)
        ? "ChromeOS"
        : /Windows/i.test(ua)
          ? "Windows"
          : /Mac OS X|Macintosh/i.test(ua)
            ? "macOS"
            : /Linux/i.test(ua)
              ? "Linux"
              : "Other";

  return { device, browser, os };
}
