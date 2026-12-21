/**
 * Third-party photographs used on the site, with the attribution their
 * licenses require. Every other photo is RAS's own.
 */
export type ImageCredit = {
  src: string;
  subject: string;
  author: string;
  license: string;
  licenseUrl?: string;
  source: string;
  /** Show the short credit on the photo itself (default). Public-domain photos are listed only. */
  onImage?: boolean;
};

/** Every photo on the site is now RAS's own, so no third-party credits are needed. */
export const imageCredits: ImageCredit[] = [];

export const creditFor = (src: string) => imageCredits.find((credit) => credit.src === src);

/** Short on-image credit line, e.g. "Photo: Tony Webster · CC BY 2.0". */
export const creditLine = (src: string) => {
  const credit = creditFor(src);
  return credit && credit.onImage !== false
    ? `Photo: ${credit.author} · ${credit.license}`
    : undefined;
};
