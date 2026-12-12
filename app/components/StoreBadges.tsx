import Image from "next/image";
import { APP_STORE_URL, PLAY_STORE_URL } from "./links";

// Apple's and Google's own badges, unchanged, as their marketing pages hand them out (12 Dec 2026):
// public/store/app-store-badge.svg is Apple's "Download on the App Store" (US-UK, black; 119.66 × 40)
// and public/store/google-play-badge.png is Google's "Get it on Google Play" (646 × 250, which holds
// the 564 × 168 badge inside 41px of clear space). The CSS draws the two the same height.
export function StoreBadges({ className }: { className?: string }) {
  return (
    <div className={className ? `store-badges ${className}` : "store-badges"}>
      <a className="store-badge" href={APP_STORE_URL}>
        <Image src="/store/app-store-badge.svg" alt="Download on the App Store" width={120} height={40} unoptimized />
      </a>
      <a className="store-badge store-badge-google" href={PLAY_STORE_URL}>
        <Image src="/store/google-play-badge.png" alt="Get it on Google Play" width={646} height={250} unoptimized />
      </a>
    </div>
  );
}
