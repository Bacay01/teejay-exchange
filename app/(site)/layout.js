import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HelpWidget from "@/components/support/HelpWidget";
import GiftsData from "@/components/shop/GiftsData";

// Customer pages get the header and footer; the admin has its own shell.
export default function SiteLayout({ children }) {
  return (
    <GiftsData>
      <Header />
      <main className="pt-[var(--hdr)]">{children}</main>
      <Footer />
      <HelpWidget />
    </GiftsData>
  );
}
