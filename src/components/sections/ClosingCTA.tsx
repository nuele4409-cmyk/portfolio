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
    <section aria-labelledby="closing-title" className="relative py-24 sm:py-32">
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
            <Reveal delay={0.16} className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
              {/* with a booking link: Book (filled) → WhatsApp (outline) → Email (text link) */}
              {hasBooking ? (
                <BookCallButton sketched note="above" />
              ) : (
                <ButtonLink href={mailHref(email)} size="lg" sketched icon="none">
                  {closing.primaryCta}
                </ButtonLink>
              )}
              {whatsapp && (
                <ButtonLink href={waHref(whatsapp)} size="lg" variant="secondary" className="whitespace-nowrap" icon={<MessageCircle aria-hidden strokeWidth={2} className="size-[18px]" />}>
                  Chat on WhatsApp
                </ButtonLink>
              )}
              {hasBooking && (
                <ButtonLink href={mailHref(email)} variant="ghost" size="md" icon="none" className="whitespace-nowrap px-2">
                  {closing.primaryCta}
                </ButtonLink>
              )}
              {email && <CopyEmailButton email={email} />}
            </Reveal>
            <Annotation
              text={closing.annotation}
              arrow="left"
              color="crimson"
              className="absolute -bottom-10 right-0 hidden lg:flex xl:right-8"
              delay={0.8}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
