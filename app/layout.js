import { Inter, Montserrat, Pacifico } from "next/font/google";
import Splash from "@/components/Splash";
import RegisterSW from "@/components/pwa/RegisterSW";
import PullToRefresh from "@/components/pwa/PullToRefresh";
import SeedCatalog from "@/components/shop/SeedCatalog";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
// handwritten style for the TeejayGifts name
const pacifico = Pacifico({ subsets: ["latin"], weight: "400", variable: "--font-pacifico", display: "swap" });
const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata = {
  title: {
    default: "TeejayGifts: Gifts delivered worldwide",
    template: "%s · TeejayGifts",
  },
  description:
    "Send a gift to anyone, anywhere in the world. Tell us who it's for and your budget, see real photos, and we deliver it to their door.",
  applicationName: "TeejayGifts",
  appleWebApp: { capable: true, title: "TeeJay", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport = {
  themeColor: "#f5f6fa",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Runs before the first paint: marks that JavaScript is on (for entrance animations),
// and plays the splash once per launch, never for reduced motion.
const SPLASH_SCRIPT = `try{var d=document.documentElement;d.classList.add("js");if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&!sessionStorage.getItem("tj-splash")){sessionStorage.setItem("tj-splash","1");d.classList.add("tj-splash")}}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${montserrat.variable} ${pacifico.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SPLASH_SCRIPT }} />
      </head>
      <body className="min-h-dvh">
        <RegisterSW />
        <SeedCatalog />
        <Splash />
        <PullToRefresh>{children}</PullToRefresh>
      </body>
    </html>
  );
}
