import { Suspense } from "react";
import type { Metadata } from "next";
import { CardClient } from "./CardClient";

// Private, tokenized card — never indexed.
export const metadata: Metadata = {
  title: "Ma carte Epictete",
  robots: { index: false, follow: false },
};

export default async function CartePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <Suspense fallback={null}>
      <CardClient token={token} />
    </Suspense>
  );
}
