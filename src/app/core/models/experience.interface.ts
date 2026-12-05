export interface Experience {
  role: string;
  company: string;
  /** Employment type, e.g. "Full-time", "Part-time", "Freelance". */
  type: string;
  period: string;
  highlights: readonly string[];
  /** Optional evidence for the role, such as a reference letter or certificate. */
  proof?: { label: string; url: string };
}
