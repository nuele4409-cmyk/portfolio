import { hasStudioAccess, studioConfigured } from "./auth";
import { StudioGate } from "@/components/studio/StudioGate";
import { Studio } from "@/components/studio/Studio";
import { projects as starterProjects } from "@/data/portfolio";
import { getProjects } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function StudioPage() {
  if (!studioConfigured()) return <StudioGate locked />;
  if (!(await hasStudioAccess())) return <StudioGate />;
  // the projects as the live site shows them, so ones added in the admin are presets too
  const projects = await getProjects();
  return <Studio projects={projects.length ? projects : starterProjects} />;
}
