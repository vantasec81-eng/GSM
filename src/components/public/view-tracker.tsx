"use client";

import { useEffect } from "react";

export function ViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    navigator.sendBeacon(`/api/v1/articles/${slug}/view`);
  }, [slug]);
  return null;
}
