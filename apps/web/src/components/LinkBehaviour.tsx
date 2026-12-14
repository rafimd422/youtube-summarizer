"use client";

import { forwardRef } from "react";
import NextLink, { type LinkProps } from "next/link";

/**
 * Lets MUI's ButtonBase (Button, IconButton, CardActionArea) route through
 * next/link whenever it receives an `href`, so server components can link with
 * plain `href` — no component function crosses the server/client boundary.
 * Wired in as `MuiButtonBase.defaultProps.LinkComponent`.
 */
const LinkBehaviour = forwardRef<
  HTMLAnchorElement,
  Omit<LinkProps, "href"> & { href?: LinkProps["href"] }
>(function LinkBehaviour({ href, ...props }, ref) {
  return <NextLink ref={ref} href={href ?? "#"} {...props} />;
});

export default LinkBehaviour;
