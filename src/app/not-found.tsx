import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="container flex min-h-[70vh] flex-col items-center justify-center py-24 text-center">
      <p className="label-mono">[ 404 // page torn out ]</p>
      <h1 className="mt-6 text-display-lg font-semibold">
        This page is <span className="font-serif font-normal italic">missing</span> from the notebook.
      </h1>
      <p className="mt-4 max-w-md text-lg text-ink-graphite">It may have moved, or it never existed. Let&apos;s get you back.</p>
      <div className="mt-8">
        <ButtonLink href="/">Back to home</ButtonLink>
      </div>
    </section>
  );
}
