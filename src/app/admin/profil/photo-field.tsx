"use client";

import { useState } from "react";
import { MediaPicker } from "@/components/admin/media-picker";
import type { UploadedMedia } from "@/components/admin/media-uploader";

export function PhotoField({ initial, media }: { initial: string; media: UploadedMedia[] }) {
  const [value, setValue] = useState(initial);
  const [library, setLibrary] = useState(media);
  return <MediaPicker name="photoMediaId" label="Photo" value={value} library={library} onChange={setValue}
    onUploaded={(m) => setLibrary((l) => [m, ...l])} />;
}
