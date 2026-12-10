import { Megaphone } from 'lucide-react';
import { useSite } from '../../context/SiteContext';

export default function AnnouncementBanner() {
  const { announcement, announcementActive } = useSite();
  if (!announcementActive || !announcement) return null;
  return (
    <div className="mx-auto mt-3 flex w-fit max-w-[calc(100%-1.5rem)] items-center rounded-full border border-accent/30 bg-bg-elevated/90 px-4 py-2 text-sm">
      <Megaphone className="mr-2 size-4 shrink-0 text-accent" aria-hidden />
      {announcement}
    </div>
  );
}
