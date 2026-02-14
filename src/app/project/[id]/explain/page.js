"use client";

import { useParams } from "next/navigation";
import TopBar from "../../../../../components/layout/TopBar";
import ExplanationForm from "../../../../../components/explain/ExplanationForm";

export default function ExplainPage() {
  const params = useParams();

  return (
    <>
      <TopBar
        title="Explain"
        subtitle="Help us understand your recording"
      />
      <ExplanationForm projectId={params.id} />
    </>
  );
}
