/**
 * A WhatsApp number as typed in the admin ("0803 123 4567", "+234 803…", "234803…") → digits
 * in international form, or "" if it doesn't look like a number. Local 0-numbers are Nigerian.
 */
export function waNumber(raw: string | undefined) {
  let d = (raw ?? "").replace(/[^\d]/g, "");
  if (d.startsWith("0") && d.length === 11) d = "234" + d.slice(1);
  return d.length >= 10 && d.length <= 15 ? d : "";
}

/** Opens a WhatsApp chat with a first message already typed. */
export function waHref(number: string, text = "Hi! I saw your portfolio and I'd like to talk about a project.") {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

/** "Let's talk" opens an email; with no address saved yet it still opens a blank draft. */
export function mailHref(email: string, subject = "New project") {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}`;
}
