import { PHOTO_CREDITS } from "@/lib/photo-credits";

export const metadata = { title: "Photo credits" };

const nice = (f) => f.replace(".jpg", "").replace(/-/g, " ");

export default function Page() {
  return (
    <section className="wrap pt-10 pb-20 sm:pt-14">
      <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-[clamp(1.9rem,1.2rem+3vw,3rem)] font-bold tracking-[-0.025em] text-ink">Photo credits</h1>
      <p className="mt-4 leading-relaxed text-body">
        The sample photos on this site come from{" "}
        <a href="https://www.pexels.com" target="_blank" rel="noopener noreferrer" className="font-semibold text-brand hover:underline">Pexels</a>, used under the{" "}
        <a href="https://www.pexels.com/license/" target="_blank" rel="noopener noreferrer" className="font-semibold text-brand hover:underline">Pexels licence</a>. Thank you to these photographers.
      </p>
      {["hero", "occasions", "gifts"].map((group) => (
        <div key={group} className="mt-10">
          <h2 className="font-display text-lg font-bold text-ink capitalize">{group}</h2>
          <ul className="mt-3 divide-y divide-line rounded-[1.25rem] border border-line">
            {PHOTO_CREDITS.filter((c) => c.group === group).map((c) => (
              <li key={c.file} className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-4 py-3 text-[15px]">
                <span className="text-body capitalize">{nice(c.file)}</span>
                <a href={c.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink hover:text-brand">{c.by}</a>
              </li>
            ))}
          </ul>
        </div>
      ))}
      </div>
    </section>
  );
}
