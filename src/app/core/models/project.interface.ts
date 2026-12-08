import { Proof } from './proof.interface';

export interface ProjectVideo {
  /** Short name shown on the switch in the dialog, e.g. "Desktop" or "Phone". */
  label: string;
  url: string;
  /** Image shown before the video plays. Defaults to the project's thumbnail. */
  poster?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  longDescription?: string;
  /** Required for featured projects. Also used as the poster for the demo video. */
  thumbnailUrl?: string;
  /** The app's icon. Shown small next to the title when the project is represented by screenshots. */
  icon?: string;
  /**
   * Portrait phone screenshots. The card shows the first two; the detail dialog shows all of them.
   * Crop out the phone status bar and leave out screens that show other people's personal data.
   */
  screenshots?: string[];
  /**
   * How the first two screenshots are arranged on the card. "phones" (default) shows two portrait
   * phone screens side by side. "desktop-phone" shows a wide desktop screenshot first with a phone
   * screen overlapping it, for apps that also run as a website.
   */
  screensLayout?: 'phones' | 'desktop-phone';
  /**
   * CSS background of the tile behind the image. For logos, use the logo's own background
   * colour so the logo blends into the tile instead of sitting in a box.
   */
  tint?: string;
  /** "cover" fills the tile (photos, gradients). "contain" (default) keeps the whole logo visible. */
  fit?: 'contain' | 'cover';
  /** One headline number, shown large next to the title. Only use figures you can back up. */
  metric?: { value: string; label: string };
  /** A single demo video. For several (say desktop and phone), use `videos` instead. */
  videoUrl?: string; // Local path or external link
  /** Several demo videos. The dialog gets a switch between them. */
  videos?: ProjectVideo[];
  playStoreUrl?: string;
  appStoreUrl?: string;
  /** Live web version of the app. */
  webUrl?: string;
  githubUrl?: string;
  /** A certificate or letter about this project. Shown as a link next to the store links. */
  proof?: Proof;
  techStack: string[];
  /** Featured projects get a full case-study block; the rest are listed in the compact index. */
  isFeatured: boolean;
}
