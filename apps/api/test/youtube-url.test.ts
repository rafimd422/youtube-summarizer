import assert from "node:assert/strict";
import { test } from "node:test";
import { InvalidUrlError } from "../src/utils/youtube/errors.js";
import { extractYoutubeVideoId } from "../src/utils/youtube/url.js";

test("extracts the video ID from supported URL shapes", () => {
  const urls = [
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10",
    "https://youtu.be/dQw4w9WgXcQ",
    "https://m.youtube.com/shorts/dQw4w9WgXcQ",
    "https://youtube.com/embed/dQw4w9WgXcQ",
    "  https://music.youtube.com/live/dQw4w9WgXcQ  ",
  ];
  for (const url of urls) assert.equal(extractYoutubeVideoId(url), "dQw4w9WgXcQ", url);
});

test("rejects anything that is not a YouTube video URL", () => {
  const urls = [
    "not a url",
    "ftp://youtube.com/watch?v=dQw4w9WgXcQ",
    "https://example.com/watch?v=dQw4w9WgXcQ",
    "https://youtube.com/watch?v=short",
  ];
  for (const url of urls) assert.throws(() => extractYoutubeVideoId(url), InvalidUrlError, url);
});
