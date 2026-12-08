import { Proof } from './proof.interface';

export interface Experience {
  role: string;
  company: string;
  /** Square company logo (WebP). Without one, the first letters of the name are shown. */
  logo?: string;
  /** Employment type, e.g. "Full-time", "Part-time", "Freelance". */
  type: string;
  period: string;
  highlights: readonly string[];
  /** Evidence for the role: reference letters, certificates, a profile screenshot. */
  proofs?: readonly Proof[];
}
