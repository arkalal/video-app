"use client";

import { useParams } from "next/navigation";
import TopBar from "../../../../../components/layout/TopBar";
import ScreenRecorder from "../../../../../components/recorder/ScreenRecorder";

export default function RecordPage() {
  const params = useParams();

  return (
    <>
      <TopBar
        title="Record"
        subtitle="Capture your screen, cursor movements, and clicks"
      />
      <ScreenRecorder projectId={params.id} />
    </>
  );
}
