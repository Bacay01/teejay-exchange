"use client";

import GiftStrip from "./GiftStrip";
import { PERSONALISED_DAYS, SAME_DAY_PLACES, hasSameDay } from "@/lib/catalog";

// Fresh and edible gifts that can arrive today (like Kash's "Same-day gifts").
export default function SameDayGifts() {
  return <GiftStrip id="sameday-title" eyebrow="Arrives today" title="Same-day gifts" text={`Fresh flowers, cakes and treats delivered today in the ${SAME_DAY_PLACES}.`} href="/gifts?sameday=1" pick={hasSameDay} />;
}

// Gifts made with their name, photo or message
export function PersonalisedGifts() {
  return <GiftStrip id="personal-title" eyebrow="Made just for them" title="Personalised gifts" text={`With their name, a date or a short message. Ready in ${PERSONALISED_DAYS}.`} href="/gifts?personal=1" pick={(g) => g.personalized} />;
}
