"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

// Display-only QR. The till identifies members by phone lookup; this is a brand
// touch + fallback. Encodes qr_payload if the engine provides it, otherwise the
// card URL (scanning reopens the same card). High contrast for restaurant light.
export function QrImage({ value, label }: { value: string; label: string }) {
  const [src, setSrc] = useState<string>("");

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value, {
      errorCorrectionLevel: "M",
      margin: 1,
      scale: 8,
      color: { dark: "#17180e", light: "#ffffff" },
    })
      .then((url) => {
        if (active) setSrc(url);
      })
      .catch(() => {
        if (active) setSrc("");
      });
    return () => {
      active = false;
    };
  }, [value]);

  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt={label} width={150} height={150} /> : <span aria-hidden="true" />;
}
