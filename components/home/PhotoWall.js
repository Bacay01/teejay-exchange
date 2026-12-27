import Image from "next/image";
import { BLUR, SAMPLE_GIFTS } from "@/lib/sample-gifts";
import { OCCASIONS } from "@/lib/site";

// Tilted wall of real gift photos drifting forever (same idea as the Agrova hero).
// Each column shows its photos twice and slides by 50%, so the loop never jumps.
const PHOTOS = [
  ...SAMPLE_GIFTS.map((g) => g.photos[0]),
  ...OCCASIONS.map((o) => `/occasions/${o.slug}.jpg`),
];
const COLUMNS = [
  { speed: "58s", reverse: false, show: "" },
  { speed: "72s", reverse: true, show: "" },
  { speed: "62s", reverse: false, show: "" },
  { speed: "76s", reverse: true, show: "hidden sm:block" },
  { speed: "60s", reverse: false, show: "hidden lg:block" },
  { speed: "70s", reverse: true, show: "hidden xl:block" },
];
// neighbouring columns never start on the same photo
const columnPhotos = (i) => Array.from({ length: 4 }, (_, k) => PHOTOS[(i * 5 + k * 7) % PHOTOS.length]);

export default function PhotoWall() {
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden bg-brand-50" aria-hidden>
      <div className="absolute top-1/2 left-1/2 flex w-[135%] -translate-x-1/2 -translate-y-1/2 -rotate-[10deg] gap-3 sm:gap-4">
        {COLUMNS.map((col, i) => {
          const photos = columnPhotos(i);
          return (
            <div key={i} className={`min-w-0 flex-1 ${col.show}`}>
              <div className={`wall-col flex flex-col gap-3 sm:gap-4 ${col.reverse ? "reverse" : ""}`} style={{ "--wall-speed": col.speed }}>
                {[...photos, ...photos].map((src, j) => (
                  <div key={j} className={`relative w-full overflow-hidden rounded-[1.25rem] bg-brand-100 sm:rounded-[1.5rem] ${(j + i) % 3 === 0 ? "aspect-square" : "aspect-[4/5]"}`}>
                    <Image src={src} alt="" fill quality={50} sizes="(min-width: 1280px) 18vw, (min-width: 640px) 28vw, 40vw" placeholder="blur" blurDataURL={BLUR[src]} className="object-cover" />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
