import type { Metadata } from "next";
import { ChangeSlugForm } from "@/components/dashboard/change-slug-form";
import { ProfileSubpage } from "@/components/dashboard/profile-subpage";
import { ShareCardSection } from "@/components/dashboard/share-card/share-card-section";
import { QrCard, ShareLinkCard } from "@/components/dashboard/share-cards";
import { getDb } from "@/db";
import { copy } from "@/lib/copy";
import { appUrl } from "@/lib/env";
import { getCurrentBusiness } from "@/lib/session";
import { loadShareCardData } from "@/server/queries/share-card";

export const metadata: Metadata = { title: "Tu link y código QR — AgendoMX", robots: { index: false } };

export default async function LinkPage() {
  const business = (await getCurrentBusiness())!;
  const host = new URL(appUrl()).host;
  const publicUrl = `${appUrl()}/${business.slug}`;
  const card = await loadShareCardData(await getDb(), business);
  return (
    <ProfileSubpage title={copy.panel.profile.link.title}>
      <ShareLinkCard publicUrl={publicUrl} publicHost={host} slug={business.slug} businessName={business.name} />
      <ShareCardSection data={card} slug={business.slug} shareText={copy.onboarding.done.shareText(business.name)} />
      <QrCard publicUrl={publicUrl} publicHost={host} slug={business.slug} />
      <ChangeSlugForm key={business.slug} currentSlug={business.slug} publicHost={host} />
    </ProfileSubpage>
  );
}
