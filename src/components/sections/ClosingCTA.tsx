import { closing } from "@/data/portfolio";
import { getContact } from "@/lib/content";
import { mailHref, waHref } from "@/lib/contact";
import { MessageCircle } from "lucide-react";
import { SplitEyebrow } from "@/components/ui/SplitEyebrow";
import { DropIn, Reveal } from "@/components/ui/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { BookCallButton, hasBooking } from "@/components/ui/BookCallButton";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { Annotation } from "@/components/ui/Annotation";

export async function ClosingCTA() {
  const { email, whatsapp } = await getContact();
  return (
    <section aria-labelledby="closing-title" className="relative py-12 sm:py-16">
      <div className="container">
        <div className="kraft relative rounded-[28px] px-6 py-16 text-center shadow-paper sm:px-12 sm:py-24">
          <div className="relative">
            <SplitEyebrow text={closing.eyebrow} className="justify-center" />
            <DropIn>
              <h2 id="closing-title" className="mx-auto mt-6 max-w-4xl text-display-xl font-semibold">
                {closing.lead} {closing.emphasis}{" "}
                <span className="highlight-mark">{closing.tail}</span>
              </h2>
            </DropIn>
            <Reveal delay={0.08}>
              <p className="mx-auto mt-6 max-w-lg text-lg font-medium leading-relaxed text-ink-graphite">{closing.sub}</p>
            </Reveal>
            {/* three equal buttons: Book a call (navy) · WhatsApp (outline) · copy the email (outline) */}
            <Reveal delay={0.16} className="mx-auto mt-10 grid w-full max-w-[880px] gap-3 sm:grid-cols-[repeat(auto-fit,minmax(0,1fr))]">
              {hasBooking ? (
                <BookCallButton sketched className="w-full" />
              ) : (
                <ButtonLink href={mailHref(email)} size="lg" sketched icon="none" className="w-full">
                  {closing.primaryCta}
                </ButtonLink>
              )}
              {whatsapp && (
                <ButtonLink href={waHref(whatsapp)} size="lg" variant="secondary" className="w-full whitespace-nowrap" icon={<MessageCircle aria-hidden strokeWidth={2} className="size-[18px]" />}>
                  Chat on WhatsApp
                </ButtonLink>
              )}
              {email && <CopyEmailButton email={email} className="w-full justify-center" />}
            </Reveal>
            {/* the section's one margin note, under the buttons it's about (no arrow pointing at nothing) */}
            <Annotation text={closing.annotation} arrow="none" color="crimson" className="mx-auto mt-8 w-fit" />
          </div>
        </div>
      </div>
    </section>
  );
}
