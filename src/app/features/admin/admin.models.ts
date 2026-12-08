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
