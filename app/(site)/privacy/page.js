import Link from "next/link";
import { SITE, waLink } from "@/lib/site";

export const metadata = {
  title: "Privacy",
  description: "What TeeJay Exchange collects when you send a gift, why, who it's shared with, and how to ask us to delete it.",
};

const UPDATED = "31 December 2026";

// Services that handle some data for us, and what for. Keep this list in step with the code.
const SERVICES = [
  ["Vercel", "Runs the website."],
  ["Neon", "Stores gifts, orders and requests in a secure database."],
  ["Cloudinary", "Stores and shows the gift photos."],
  ["Resend", "Sends our emails, such as order updates."],
  ["Geoapify", "Suggests addresses while you type the street at checkout."],
];

function Section({ title, children }) {
  return (
    <section className="mt-10">
      <h2 className="font-display text-xl font-bold text-ink">{title}</h2>
      <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-body sm:text-base">{children}</div>
    </section>
  );
}

const List = ({ items }) => (
  <ul className="list-disc space-y-1.5 pl-5 marker:text-brand">
    {items.map((x) => <li key={x}>{x}</li>)}
  </ul>
);

export default function Page() {
  return (
    <article className="wrap pt-10 pb-20 sm:pt-14">
      <div className="mx-auto max-w-3xl">
      <p className="text-xs font-bold tracking-[0.14em] text-gift uppercase">Your privacy</p>
      <h1 className="mt-2 font-display text-[clamp(1.9rem,1.2rem+3vw,3rem)] font-bold tracking-[-0.025em] text-ink">How we look after your details</h1>
      <p className="mt-4 text-base leading-relaxed text-body sm:text-lg">
        To send a gift we need to know who it&apos;s for and where it&apos;s going. This page explains, in plain words, what we collect, why, and what you can ask us to do with it.
      </p>
      <p className="mt-2 text-sm text-muted">Last updated {UPDATED}</p>

      <Section title="Who we are">
        <p>{SITE.name} finds, buys and delivers gifts to people anywhere in the world. When this page says &quot;we&quot;, it means {SITE.name}.</p>
      </Section>

      <Section title="What we collect">
        <List
          items={[
            "About you: your name, WhatsApp number and, if you give it, your email.",
            "About the person receiving the gift: their name, delivery address and, if you give it, their phone number.",
            "About the gift: what you ordered or asked for, the occasion, your budget, any card message or personalisation, and photos you choose to share.",
          ]}
        />
        <p>We don&apos;t ask for card or bank details on this website. Payment is confirmed with you on WhatsApp.</p>
      </Section>

      <Section title="Why we use it">
        <List
          items={[
            "To find, buy and deliver the gift.",
            "To message you on WhatsApp or email about your gift: options, payment, delivery and tracking.",
            "To answer you when you chat with us for help.",
          ]}
        />
        <p>We don&apos;t sell your details, and we don&apos;t use them for adverts.</p>
      </Section>

      <Section title="Who it's shared with">
        <p>Only what&apos;s needed to get the gift to its new home:</p>
        <List
          items={[
            "The store we buy the gift from, and the courier that delivers it, get the receiving person's name, address and phone number.",
            "These services help run the site and handle some details for us:",
          ]}
        />
        <ul className="mt-1 divide-y divide-line rounded-[1.25rem] border border-line bg-paper">
          {SERVICES.map(([name, what]) => (
            <li key={name} className="flex flex-col gap-0.5 px-4 py-3 sm:flex-row sm:gap-4">
              <span className="w-28 shrink-0 font-semibold text-ink">{name}</span>
              <span className="text-body">{what}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Address suggestions">
        <p>
          When you type a street at checkout, the letters you type and the country you picked are sent to Geoapify to suggest matching addresses. They go through our own server, so Geoapify doesn&apos;t receive your name, phone number, email or internet address, and we don&apos;t save what you type there. You can always ignore the suggestions and type the address yourself.
        </p>
      </Section>

      <Section title="What stays on your phone">
        <p>Your cart and saved gifts are kept only in your own browser, on your own device. Clearing your browser&apos;s data removes them.</p>
      </Section>

      <Section title="Cookies and tracking">
        <p>We only use the cookies the site needs to work, such as keeping our own team signed in. There are no advertising cookies and no tracking across other websites.</p>
      </Section>

      <Section title="How long we keep it">
        <p>We keep order and request details for as long as we need them to deliver your gift, handle any problem with it, and keep the records the law asks us to keep. After that, we delete them.</p>
      </Section>

      <Section title="Your choices">
        <p>You can ask us to show you the details we hold about you, correct them, or delete them. Just message us and we&apos;ll reply as soon as we can.</p>
      </Section>

      <Section title="Talk to us">
        <p>
          Questions about your details? Message us on WhatsApp at{" "}
          <a href={waLink("Hi TeeJay Exchange, I have a question about my details.")} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand hover:underline">{SITE.whatsappDisplay}</a>{" "}
          or use our <Link href="/contact" className="font-semibold text-brand hover:underline">contact page</Link>.
        </p>
      </Section>
      </div>
    </article>
  );
}
