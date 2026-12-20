export type FacebookPostLink = { title: string; date: string; url: string };
export const maximumFacebookPosts = 6;
const facebookHosts = ["facebook.com", "www.facebook.com"];

export const defaultFacebookPosts: FacebookPostLink[] = [
  {
    title: "44th church anniversary and water baptisms",
    date: "2026-10-26",
    url: "https://www.facebook.com/fbcsi4Christ/posts/pfbid02ppH1HCpgmuAgXjHmKvmSAhmhooMbDMWNfEANAGMcD63oDbJSwRGm3xVejxCbkwk9l",
  },
  {
    title: "Church photo update",
    date: "2026-10-22",
    url: "https://www.facebook.com/fbcsi4Christ/posts/pfbid0SNiD3o9k4MNa5gzQzfHL9K65cZrWmdcF5bZtAoev6zXoczYqxbLdStrRYt7mtGNgl",
  },
  {
    title: "Sunday worship service",
    date: "2026-10-18",
    url: "https://www.facebook.com/fbcsi4Christ/posts/pfbid0ZSU6mSZF9H52bhRprwroB7UFmSZFBdtPUztyrdnp8H9Gu3b532Ary8HPVddBktfpl",
  },
];

function validDate(value: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    new Date(value + "T00:00:00Z").toISOString().slice(0, 10) === value
  );
}

function facebookUrl(value: string) {
  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      !facebookHosts.includes(url.hostname) ||
      url.pathname === "/"
    )
      return null;
    return url.href;
  } catch {
    return null;
  }
}

export function validateFacebookPosts(value: unknown): FacebookPostLink[] {
  if (!Array.isArray(value) || value.length > maximumFacebookPosts) {
    throw new Error(`Feature up to ${maximumFacebookPosts} Facebook posts.`);
  }
  return value.map((entry, index) => {
    const row = `Facebook post ${index + 1}`;
    if (!entry || typeof entry !== "object")
      throw Object.assign(new Error(`Check ${row}.`), {
        field: "facebookPostTitle",
        index,
      });
    const { title, date, url } = entry as Record<string, unknown>;
    if (typeof title !== "string" || !title.trim() || title.trim().length > 120)
      throw Object.assign(
        new Error(`${row}: enter a title of up to 120 characters.`),
        { field: "facebookPostTitle", index },
      );
    if (typeof date !== "string" || !validDate(date))
      throw Object.assign(new Error(`${row}: choose the date it was posted.`), {
        field: "facebookPostDate",
        index,
      });
    const href = typeof url === "string" ? facebookUrl(url.trim()) : null;
    if (!href)
      throw Object.assign(
        new Error(`${row}: paste the post’s https://www.facebook.com/… link.`),
        { field: "facebookPostUrl", index },
      );
    return { title: title.trim(), date, url: href };
  });
}

export function facebookPostsFromForm(form: FormData): FacebookPostLink[] {
  const titles = form.getAll("facebookPostTitle");
  const dates = form.getAll("facebookPostDate");
  const urls = form.getAll("facebookPostUrl");
  if (titles.length !== dates.length || titles.length !== urls.length) {
    throw new Error(
      "The featured Facebook posts are incomplete. Reload the editor and try again.",
    );
  }
  return validateFacebookPosts(
    titles.map((title, index) => ({
      title,
      date: dates[index],
      url: urls[index],
    })),
  );
}

export function facebookPostDateLabel(date: string) {
  return new Intl.DateTimeFormat("en-PH", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(date + "T00:00:00Z"));
}
