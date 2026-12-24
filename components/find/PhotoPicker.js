"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { MAX_PHOTOS, MAX_PHOTO_MB, PHOTO_TYPES } from "@/lib/find-options";

// Lets people add up to 3 pictures of gifts they like. Checked here for speed;
// the server will check type and size again when uploads go live.
export default function PhotoPicker({ photos, setPhotos }) {
  const inputRef = useRef(null);
  const [error, setError] = useState("");
  const latest = useRef(photos);

  useEffect(() => {
    latest.current = photos;
  }, [photos]);
  // free the preview memory when the form goes away
  useEffect(() => () => latest.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  const add = (files) => {
    setError("");
    const room = MAX_PHOTOS - photos.length;
    const picked = [];
    for (const file of Array.from(files)) {
      if (picked.length >= room) {
        setError(`You can add up to ${MAX_PHOTOS} pictures.`);
        break;
      }
      if (!PHOTO_TYPES.includes(file.type)) {
        setError("Use a JPG, PNG, WEBP or HEIC picture.");
        continue;
      }
      if (file.size > MAX_PHOTO_MB * 1024 * 1024) {
        setError(`Each picture must be under ${MAX_PHOTO_MB} MB.`);
        continue;
      }
      picked.push({ id: `${file.name}-${file.size}-${file.lastModified}`, file, url: URL.createObjectURL(file) });
    }
    if (picked.length) setPhotos([...photos, ...picked]);
    if (inputRef.current) inputRef.current.value = "";
  };

  const remove = (id) => {
    const p = photos.find((x) => x.id === id);
    if (p) URL.revokeObjectURL(p.url);
    setPhotos(photos.filter((x) => x.id !== id));
  };

  return (
    <div>
      <p className="flex items-baseline justify-between gap-3 text-[15px] font-semibold text-ink">
        Pictures of gifts you like
        <span className="text-xs font-medium text-muted">Optional</span>
      </p>
      <p className="mt-1 text-sm text-muted">A screenshot from anywhere helps us find the right thing.</p>

      <ul className="mt-3 grid grid-cols-3 gap-2 sm:max-w-sm">
        {photos.map((p) => (
          <li key={p.id} className="relative aspect-square overflow-hidden rounded-2xl border border-line bg-brand-50">
            {/* eslint-disable-next-line @next/next/no-img-element -- local preview of the user's own file */}
            <img src={p.url} alt="" className="size-full object-cover" />
            <button
              type="button"
              onClick={() => remove(p.id)}
              aria-label="Remove picture"
              className="absolute top-1.5 right-1.5 grid size-8 place-items-center rounded-full bg-ink/70 text-white backdrop-blur hover:bg-ink"
            >
              <X className="size-4" aria-hidden />
            </button>
          </li>
        ))}
        {photos.length < MAX_PHOTOS && (
          <li>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-line text-sm font-medium text-muted transition-colors hover:border-brand hover:text-brand"
            >
              <ImagePlus className="size-6" aria-hidden />
              Add
            </button>
          </li>
        )}
      </ul>
      <input
        ref={inputRef}
        type="file"
        accept={PHOTO_TYPES.join(",")}
        multiple
        className="sr-only"
        tabIndex={-1}
        aria-label="Add pictures"
        onChange={(e) => add(e.target.files)}
      />
      {error && <p className="mt-2 text-sm font-medium text-error">{error}</p>}
    </div>
  );
}
