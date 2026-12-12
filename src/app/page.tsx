import React from "react";
import { prisma } from "@/lib/prisma";
import { LandingClient } from "@/components/LandingClient";

export default async function LandingPage() {
  let productConfig = null;
  let siteSettings = null;
  try {
    [productConfig, siteSettings] = await Promise.all([
      prisma.productConfig.findUnique({ where: { id: "nuvora-shoe-dryer" } }),
      prisma.siteSettings.findUnique({ where: { id: "default" } }),
    ]);
  } catch {
    // Graceful fallback if database is not yet provisioned
  }

  const unitPrice = productConfig?.sellingPrice ?? 299;
  const supportPhone = siteSettings?.supportPhone ?? "+212 642-394756";
  const supportEmail = siteSettings?.supportEmail ?? "support@nouvora.ma";

  return (
    <LandingClient
      unitPrice={unitPrice}
      supportPhone={supportPhone}
      supportEmail={supportEmail}
    />
  );
}
