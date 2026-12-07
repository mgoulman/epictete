import type { Metadata } from "next";
import { EnrollClient } from "./EnrollClient";

// Public enrollment front door. Kept noindex until the CNDP declaration is filed
// (launch gate, loyalty-privacy-legal). Not linked from site nav before launch.
export const metadata: Metadata = {
  title: "La carte Epictete — Le cercle",
  description: "Rejoignez le cercle Epictete. Chaque visite vous rapproche d'un dessert offert.",
  robots: { index: false, follow: false },
};

export default function FidelitePage() {
  return <EnrollClient />;
}
