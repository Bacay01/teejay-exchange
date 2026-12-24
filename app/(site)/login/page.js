import AuthShell from "@/components/auth/AuthShell";
import AuthFlow from "@/components/auth/AuthFlow";

export const metadata = { title: "Sign in", description: "Sign in with your WhatsApp number." };

export default function Page() {
  return (
    <AuthShell>
      <AuthFlow mode="login" />
    </AuthShell>
  );
}
