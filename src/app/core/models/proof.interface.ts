/** A document that backs up a claim on the site: a letter, certificate or screenshot. */
export interface Proof {
  /** Link text, e.g. "Experience letter from Ethio Clicks, August 2022". */
  label: string;
  /** A file under assets/images/proof/ or an external address. */
  url: string;
}
