/** "Let's talk" opens an email; with no address saved yet it still opens a blank draft. */
export function mailHref(email: string, subject = "New project") {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}`;
}
