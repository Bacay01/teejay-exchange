import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { getAdmin } from "@/lib/server/admin-auth";

export const metadata = { robots: { index: false, follow: false } };

// The phone's share sheet sends shared products here (see app/manifest.js).
// Only a signed-in admin is passed on to "Add from link"; everyone else gets a normal 404,
// so the public app never reveals where the admin lives.
async function Pass({ searchParams }) {
  if (!(await getAdmin())) notFound();
  const p = await searchParams;
  const all = [p.url, p.text, p.title].filter((v) => typeof v === "string").join(" ").slice(0, 2000);
  const link = all.match(/https:\/\/[^\s"'<>]+/)?.[0] || "";
  redirect(link ? `/allwell-tj/gifts?import=${encodeURIComponent(link)}` : "/allwell-tj/gifts");
}

export default function Page({ searchParams }) {
  return (
    <Suspense>
      <Pass searchParams={searchParams} />
    </Suspense>
  );
}
