import { connection } from "next/server";
import { Invitation } from "@/components/invitation";

// Couple landing page: the invitation without a guest name.
export default async function Home() {
  // Render on each request, so a storage problem during a deploy is never baked into the page.
  await connection();
  return <Invitation />;
}
