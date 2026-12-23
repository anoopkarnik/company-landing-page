/**
 * Image hosts the Next.js optimizer may fetch from. `next.config.js` and
 * `CmsImage` share this list so they cannot disagree.
 *
 * List exact buckets, never `*.r2.dev`: a wildcard would let anyone use this
 * server to resize images from their own bucket.
 */

/** @param {string | undefined} url */
function hostOf(url) {
  try {
    return url ? new URL(url).hostname : undefined;
  } catch {
    return undefined;
  }
}

/** @type {Array<{ protocol: "https"; hostname: string; pathname?: string }>} */
export const IMAGE_HOSTS = [
  ...new Set([
    hostOf(process.env.NEXT_PUBLIC_R2_PUBLIC_URL),
    "pub-540add8b8ece44cab4963a5fe4abbf37.r2.dev",
    "pub-482871a3bf4b4d1ca163bb95ce21ae2c.r2.dev",
    "0mckiahhlguhefmi.public.blob.vercel-storage.com",
    "prod-files-secure.s3.us-west-2.amazonaws.com",
  ]),
]
  .filter(Boolean)
  .map((hostname) => ({ protocol: "https", hostname }));

IMAGE_HOSTS.push({
  protocol: "https",
  hostname: "raw.githubusercontent.com",
  pathname: "/anoopkarnik/**",
});

/** @param {string} src */
export function canOptimizeImage(src) {
  if (/\.svg($|\?)/i.test(src)) return false;
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  let url;
  try {
    url = new URL(src);
  } catch {
    return false;
  }
  return IMAGE_HOSTS.some(
    ({ hostname, pathname }) =>
      url.protocol === "https:" &&
      url.hostname === hostname &&
      (!pathname || url.pathname.startsWith(pathname.replace("**", ""))),
  );
}
