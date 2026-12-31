import TJMark from "../brand/TJMark";
import Wordmark from "../brand/Wordmark";

export const authCard = "mt-8 space-y-5 rounded-[1.75rem] border border-line bg-paper p-6 shadow-[0_24px_60px_-36px_rgb(4_35_244/0.35)] xs:p-8";
export const authButton = "inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand font-semibold text-white hover:bg-brand-700 disabled:opacity-60";

export default function AuthFrame({ children }) {
  return (
    <div className="grid min-h-dvh place-items-center bg-brand-50/60 px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-3">
          <TJMark className="h-10 w-auto text-brand" />
          <div>
            <p className="text-xl"><Wordmark /></p>
            <p className="text-xs font-medium text-muted">Admin</p>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
