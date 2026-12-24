import AuthShell from "@/components/auth/AuthShell";
import AuthFlow from "@/components/auth/AuthFlow";

export const metadata = { title: "Create an account", description: "Sign up with your WhatsApp number and get a welcome gift." };

export default function Page() {
  return (
    <AuthShell>
      <AuthFlow mode="signup" />
    </AuthShell>
  );
}
