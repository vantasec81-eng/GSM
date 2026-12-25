"use client";

import { useRouter } from "next/navigation";
import { MediaUploader } from "@/components/admin/media-uploader";

export function LibraryUploader() {
  const router = useRouter();
  return <MediaUploader onUploaded={() => router.refresh()} />;
}
