"use client";

import Image from "next/image";
import { useState } from "react";
import TJMark from "../brand/TJMark";
import { BLUR } from "@/lib/sample-gifts";

// Gift photo that starts soft and blurred, then sharpens once it has loaded.
// Photos saved with the site go through next/image (resized per screen, AVIF/WebP);
// photos the admin uploaded in this browser are shown as they are.
export default function GiftImage({ src, alt, className = "", sizes = "(min-width: 1024px) 25vw, 50vw", priority = false }) {
  const [loaded, setLoaded] = useState(false);

  if (!src) {
    return (
      <div className={`grid place-items-center bg-brand-50 ${className}`} role="img" aria-label={alt}>
        <TJMark className="h-1/4 w-auto text-brand-100" />
      </div>
    );
  }

  if (src.startsWith("/")) {
    return (
      <div className={`relative overflow-hidden bg-brand-50 ${className}`}>
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          placeholder={BLUR[src] ? "blur" : "empty"}
          blurDataURL={BLUR[src]}
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-brand-50 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- photos uploaded in this browser (data URLs); they move to Cloudinary with the backend */}
      <img
        src={src}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={`size-full object-cover transition-[filter,transform,opacity] duration-700 ease-out ${loaded ? "blur-0 scale-100 opacity-100" : "scale-105 opacity-80 blur-xl"}`}
      />
    </div>
  );
}
