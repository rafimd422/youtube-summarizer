import assert from "node:assert/strict";
import { test } from "node:test";
import { toApiError } from "../src/core/http/error-handler.js";
import { TranscriptExtractionError } from "../src/utils/youtube/errors.js";

test("maps domain errors to their HTTP status", () => {
  const error = toApiError(
    new TranscriptExtractionError("LANGUAGE_UNAVAILABLE", "no captions", "dQw4w9WgXcQ"),
  );
  assert.equal(error.status, 422);
  assert.equal(error.code, "LANGUAGE_UNAVAILABLE");
});

test("reports a rejected request body as a client error", () => {
  const parseError = Object.assign(new SyntaxError("bad JSON"), {
    type: "entity.parse.failed",
    expose: true,
    status: 400,
  });
  const error = toApiError(parseError);
  assert.equal(error.status, 400);
  assert.equal(error.code, "VALIDATION_ERROR");
});

test("hides the message of unexpected errors", () => {
  const error = toApiError(new Error("connection string leaked"));
  assert.equal(error.status, 500);
  assert.equal(error.message, "Internal server error");
});
