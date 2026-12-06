import { ProjectEditor } from "@/components/admin/ProjectEditor";

export default async function AdminProject({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProjectEditor id={id} />;
}
