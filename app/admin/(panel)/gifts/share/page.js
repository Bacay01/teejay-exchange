import ShareLanding from "@/components/admin/ShareLanding";

export const metadata = { title: "Add shared gift · Admin" };

// The phone's share sheet opens this page with ?url= / ?text= when TeeJay shares
// a product from the Amazon or Shein app to the installed TeeJay Exchange app.
export default function Page() {
  return <ShareLanding />;
}
