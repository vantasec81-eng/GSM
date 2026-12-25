import { pickAdvertisement } from "@/modules/advertising/service";
import { mediaUrl } from "@/modules/media/constants";
import { AdBanner } from "./ad-banner";

/** N'occupe aucune place sans campagne en cours. */
export async function AdSlot({ placement }: { placement: string }) {
  const ad = await pickAdvertisement(placement);
  if (!ad?.creative) return null;
  return (
    <aside aria-label="Publicité" className="my-8 text-center">
      <p className="mb-1 text-xs tracking-wide text-neutral-600 uppercase">Publicité</p>
      <AdBanner campaignId={ad.id} placement={placement} href={ad.destinationUrl} src={mediaUrl(ad.creative.id)}
        alt={ad.creative.altText ?? ad.advertiser.name} width={ad.creative.width ?? undefined} height={ad.creative.height ?? undefined} />
    </aside>
  );
}
