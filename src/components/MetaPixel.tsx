"use client";

import React, { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown;
  }
}

const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "2180298216189895";

function makeEventId(prefix: string) {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function MetaPixelBase() {
  const pathname = usePathname();
  const [scriptReady, setScriptReady] = useState(false);
  const lastTrackedPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (!scriptReady || typeof window === "undefined" || !window.fbq) return;
    if (!pathname || lastTrackedPathRef.current === pathname) return;

    lastTrackedPathRef.current = pathname;
    const pageViewEventId = makeEventId("pv");
    const eventSourceUrl = window.location.href;

    window.fbq("track", "PageView", {}, { eventID: pageViewEventId });
    fetch("/api/meta/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventName: "PageView",
        eventId: pageViewEventId,
        eventSourceUrl,
      }),
    }).catch(() => {});
  }, [pathname, scriptReady]);

  return (
    <>
      <Script
        id="meta-pixel-base"
        strategy="afterInteractive"
        onLoad={() => setScriptReady(true)}
        dangerouslySetInnerHTML={{
          __html: `
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${PIXEL_ID}');
          `,
        }}
      />
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          src={`https://www.facebook.com/tr?id=${PIXEL_ID}&ev=PageView&noscript=1`}
          alt=""
        />
      </noscript>
    </>
  );
}

export function MetaProductViewContent({ unitPrice = 299 }: { unitPrice?: number }) {
  const firedRef = useRef(false);

  useEffect(() => {
    if (firedRef.current || typeof window === "undefined") return;

    const tryFire = () => {
      if (firedRef.current || !window.fbq) return false;
      firedRef.current = true;

      const viewContentEventId = makeEventId("vc");
      const viewContentData = {
        content_name: "NOUVORA Multi Functional Electric Shoe Dryer",
        content_ids: ["7d9f601e-795f-48aa-a82b-82b9860f602f"],
        content_type: "product",
        value: unitPrice,
        currency: "MAD",
      };

      window.fbq("track", "ViewContent", viewContentData, {
        eventID: viewContentEventId,
      });

      fetch("/api/meta/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventName: "ViewContent",
          eventId: viewContentEventId,
          eventSourceUrl: window.location.href,
          customData: viewContentData,
        }),
      }).catch(() => {});

      return true;
    };

    if (!tryFire()) {
      const timer = setInterval(() => {
        if (tryFire()) clearInterval(timer);
      }, 250);
      return () => clearInterval(timer);
    }
  }, [unitPrice]);

  return null;
}
