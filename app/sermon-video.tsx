"use client";

import { useState } from "react";
import { youtubeIdPattern, youtubeWatchUrl } from "../lib/sermon-fields";

export function SermonVideo({
  videoId,
  title,
}: {
  videoId: string;
  title: string;
}) {
  const [loaded, setLoaded] = useState(false);
  if (!youtubeIdPattern.test(videoId)) return null;
  return (
    <div className="sermon-recording">
      <div className="sermon-player">
        {loaded ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`}
            title={`Recording: ${title}`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <div className="sermon-video-placeholder">
            <div>
              <p>Watch the message recording</p>
              <button
                type="button"
                className="button"
                onClick={() => setLoaded(true)}
              >
                Watch recording
              </button>
              <p>
                <small>Loads a YouTube player.</small>
              </p>
            </div>
          </div>
        )}
      </div>
      <p>
        <a className="text-link" href={youtubeWatchUrl(videoId)}>
          Watch on YouTube
        </a>
      </p>
    </div>
  );
}
