import Reveal from "../Reveal";

const STEPS = [
  {
    title: "Tell us who it's for",
    text: "Share who the gift is for, the occasion, where they live and your budget. A picture of something you like helps too.",
  },
  {
    title: "See real photos",
    text: "We send you real photos of gift options that fit your budget, so you know exactly what they'll get.",
  },
  {
    title: "Pick your favourite",
    text: "Choose the one you love and we buy it for you from a trusted store.",
  },
  {
    title: "We deliver it",
    text: "We ship it to their door and keep you updated until it arrives.",
  },
];

export default function HowItWorks({ eyebrow = true }) {
  const last = STEPS.length - 1;
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="scroll-mt-[calc(var(--hdr)+1rem)] bg-brand-50/50 py-20 sm:py-24 lg:py-28">
      <div className="wrap">
        <div className="max-w-2xl">
          {eyebrow && <p className="text-[13px] font-semibold tracking-wider text-gift uppercase">How it works</p>}
          <h2
            id="how-title"
            className="mt-3 font-display text-[clamp(1.75rem,1.2rem+2.4vw,2.75rem)] leading-tight font-bold tracking-[-0.02em] text-balance text-ink"
          >
            A gift in four easy steps
          </h2>
          <p className="mt-4 text-[clamp(1rem,0.95rem+0.3vw,1.125rem)] leading-relaxed text-body">
            You tell us about them. We handle the shopping, the shipping and the waiting.
          </p>
        </div>

        <Reveal className="mt-12 lg:mt-14">
          {/* progress line on big screens: fills from step 1 to step 4 */}
          <div className="relative mb-6 hidden px-[calc(12.5%-0.5rem)] lg:block" aria-hidden>
            <div className="relative h-0.5 rounded-full bg-brand-100">
              <div className="step-track-fill absolute inset-0 rounded-full bg-gradient-to-r from-brand via-brand to-gift" />
            </div>
            <div className="absolute inset-x-[calc(12.5%-0.5rem)] -top-[5px] flex justify-between">
              {STEPS.map((s, i) => (
                <span
                  key={s.title}
                  style={{ "--i": i }}
                  className={`step-dot size-3 rounded-full border-2 ${
                    i === last ? "border-gift bg-gift" : "border-brand bg-brand"
                  }`}
                />
              ))}
            </div>
          </div>

          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {STEPS.map((s, i) => (
              <li key={s.title} style={{ "--i": i }} className="step flex">
                <div className="step-card flex w-full flex-col rounded-[1.5rem] border border-line bg-paper p-6 xs:p-7">
                  <span className="step-num font-display text-[2.75rem] leading-none font-bold tracking-tight text-brand">
                    <span>{String(i + 1).padStart(2, "0")}</span>
                  </span>
                  <span
                    className={`step-bar mt-5 block h-1 w-10 rounded-full ${i === last ? "bg-gift" : "bg-brand"}`}
                    aria-hidden
                  />
                  <h3 className="mt-5 font-display text-lg font-bold text-ink">{s.title}</h3>
                  <p className="step-text mt-2 text-[15px] leading-relaxed text-body">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
