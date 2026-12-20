"use client";

import { useEffect, useRef, useState } from "react";
import {
  maximumFacebookPosts,
  type FacebookPostLink,
} from "../../lib/facebook-posts";

export function FacebookPostsEditor({
  posts,
  disabled,
  onChange,
}: {
  posts: FacebookPostLink[];
  disabled: boolean;
  onChange?: () => void;
}) {
  const [rows, setRows] = useState(() =>
    posts.map((post, id) => ({ ...post, id })),
  );
  const nextId = useRef(posts.length);
  useEffect(() => {
    onChange?.();
  }, [rows, onChange]);
  function updatePost(id: number, changes: Partial<FacebookPostLink>) {
    setRows((current) =>
      current.map((post) => (post.id === id ? { ...post, ...changes } : post)),
    );
  }

  return (
    <fieldset
      className="schedule-editor"
      disabled={disabled}
      aria-describedby="facebook-posts-help"
    >
      <legend>Featured Facebook posts</legend>
      <p id="facebook-posts-help">
        The homepage embeds these posts in this order. They do not update
        automatically; replace them when you want to feature newer posts. Use
        public posts from the church’s Facebook Page. Add up to{" "}
        {maximumFacebookPosts}, or remove all to show only the link to the Page.
      </p>
      {rows.map((post, index) => (
        <fieldset className="schedule-entry" key={post.id}>
          <legend>Post {index + 1}</legend>
          <div className="schedule-inputs">
            <div className="settings-field">
              <label htmlFor={`facebook-post-${post.id}-title`}>Title</label>
              <input
                id={`facebook-post-${post.id}-title`}
                name="facebookPostTitle"
                value={post.title}
                onChange={(event) =>
                  updatePost(post.id, { title: event.target.value })
                }
                maxLength={120}
                required
              />
            </div>
            <div className="settings-field">
              <label htmlFor={`facebook-post-${post.id}-url`}>
                Facebook post link
              </label>
              <input
                id={`facebook-post-${post.id}-url`}
                name="facebookPostUrl"
                type="url"
                value={post.url}
                onChange={(event) =>
                  updatePost(post.id, { url: event.target.value })
                }
                placeholder="https://www.facebook.com/…"
                maxLength={500}
                required
              />
            </div>
            <div className="settings-field">
              <label htmlFor={`facebook-post-${post.id}-date`}>
                Date posted
              </label>
              <input
                id={`facebook-post-${post.id}-date`}
                name="facebookPostDate"
                type="date"
                value={post.date}
                onChange={(event) =>
                  updatePost(post.id, { date: event.target.value })
                }
                required
              />
            </div>
          </div>
          <button
            type="button"
            className="secondary-button"
            aria-label={`Remove post ${index + 1}`}
            onClick={() =>
              setRows((current) => current.filter(({ id }) => id !== post.id))
            }
          >
            Remove post
          </button>
        </fieldset>
      ))}
      <button
        type="button"
        className="secondary-button"
        disabled={rows.length >= maximumFacebookPosts}
        onClick={() => {
          const id = nextId.current++;
          setRows((current) => [
            ...current,
            { id, title: "", date: "", url: "" },
          ]);
        }}
      >
        Add post
      </button>
    </fieldset>
  );
}
