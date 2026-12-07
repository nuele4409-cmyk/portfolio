import { hasStudioAccess, studioConfigured } from "./auth";
import { StudioGate } from "@/components/studio/StudioGate";
import { Studio } from "@/components/studio/Studio";

export const dynamic = "force-dynamic";

export default async function StudioPage() {
  if (!studioConfigured()) return <StudioGate locked />;
  if (!(await hasStudioAccess())) return <StudioGate />;
  return <Studio />;
}
