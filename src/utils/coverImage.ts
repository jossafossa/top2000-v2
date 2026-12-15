export const downSize = (inputUrl: string) => {
  const url = new URL(inputUrl);
  url.searchParams.set("width", "200");
  url.searchParams.set("height", "200");

  return url.toString();
};

/** NPO has no cover for this track */
export const UNKNOWN_IMAGE = downSize(
  "https://www.nporadio2.nl/images/unknown_track_m.webp"
);
