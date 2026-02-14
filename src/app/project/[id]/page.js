import { redirect } from "next/navigation";

export default async function ProjectPage({ params }) {
  const { id } = await params;
  redirect(`/project/${id}/record`);
}
