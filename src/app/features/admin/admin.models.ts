/** Shapes of the data the admin API returns. */

export interface Doc {
  id: string;
  title: string;
  description: string;
  filename: string;
  size: number;
  contentType: string;
  requestable: boolean;
  createdAt: string;
}

/** One file of the website itself, from src/assets/asset-manifest.json. */
export interface AssetFile {
  path: string;
  size: number;
  kind: 'image' | 'video' | 'document' | 'other';
}
