import assert from "node:assert/strict";
import { test } from "node:test";
import {
  defaultFacebookPosts,
  facebookPostDateLabel,
  facebookPostsFromForm,
  validateFacebookPosts,
} from "../lib/facebook-posts.ts";

const post = {
  title: "  Christmas fellowship  ",
  date: "2026-12-20",
  url: "https://www.facebook.com/fbcsi4Christ/posts/example",
};

test("featured posts keep their order and trim titles", () => {
  assert.deepEqual(
    validateFacebookPosts([post, ...defaultFacebookPosts]).map(
      ({ title }) => title,
    ),
    ["Christmas fellowship", ...defaultFacebookPosts.map(({ title }) => title)],
  );
  assert.deepEqual(validateFacebookPosts([]), []);
});

test("featured posts accept only public Facebook HTTPS links", () => {
  for (const url of [
    "http://www.facebook.com/fbcsi4Christ/posts/example",
    "https://facebook.com.example.org/posts/example",
    "https://user:secret@www.facebook.com/posts/example",
    "javascript:alert(1)",
    "https://www.facebook.com/",
    "",
  ]) {
    assert.throws(
      () => validateFacebookPosts([{ ...post, url }]),
      /Facebook post 1: paste/,
    );
  }
});

test("featured posts reject missing titles, impossible dates and too many entries", () => {
  assert.throws(
    () => validateFacebookPosts([{ ...post, title: " " }]),
    /title/,
  );
  assert.throws(
    () => validateFacebookPosts([{ ...post, date: "2026-02-30" }]),
    /date/,
  );
  assert.throws(() => validateFacebookPosts(Array(7).fill(post)), /up to 6/);
  assert.throws(() => validateFacebookPosts("posts"), /up to 6/);
});

test("featured posts are read from the settings form in row order", () => {
  const form = new FormData();
  for (const [title, date] of [
    ["Prayer meeting", "2026-12-16"],
    ["Sunday worship", "2026-12-13"],
  ]) {
    form.append("facebookPostTitle", title);
    form.append("facebookPostDate", date);
    form.append("facebookPostUrl", post.url);
  }
  assert.deepEqual(
    facebookPostsFromForm(form).map(({ title }) => title),
    ["Prayer meeting", "Sunday worship"],
  );
  form.delete("facebookPostDate");
  assert.throws(() => facebookPostsFromForm(form), /incomplete/);
});

test("post dates display without shifting across time zones", () => {
  assert.equal(facebookPostDateLabel("2026-10-26"), "October 26, 2026");
});

test("featured post errors name the input to correct in the failing row", () => {
  assert.throws(
    () =>
      validateFacebookPosts([
        post,
        { ...post, url: "https://example.org/post" },
      ]),
    (error) => error.field === "facebookPostUrl" && error.index === 1,
  );
  assert.throws(
    () => validateFacebookPosts([{ ...post, date: "" }]),
    (error) => error.field === "facebookPostDate" && error.index === 0,
  );
});
