"use client";

import { RiDownloadLine } from "react-icons/ri";
import Button from "../ui/Button";

export default function DownloadButton({ projectId, format = "mp4", disabled = false }) {
  async function handleDownload() {
    try {
      const link = document.createElement("a");
      link.href = `/api/export/${projectId}`;
      link.download = `demo.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Download failed:", err);
    }
  }

  return (
    <Button
      size="lg"
      fullWidth
      icon={<RiDownloadLine />}
      onClick={handleDownload}
      disabled={disabled}
    >
      Download Video
    </Button>
  );
}
