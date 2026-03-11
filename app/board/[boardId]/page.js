import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ExcalidrawEditor from "@/components/excalidraw/ExcalidrawEditor";

export async function generateMetadata({ params }) {
  const { boardId } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("canvas_boards")
    .select("name")
    .eq("id", boardId)
    .single();
  return { title: data?.name ? `${data.name} — Geiger Canvas` : "Geiger Canvas" };
}

export default async function BoardPage({ params }) {
  const { boardId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: board, error } = await supabase
    .from("canvas_boards")
    .select("*")
    .eq("id", boardId)
    .eq("user_id", user?.id)
    .single();

  if (error || !board) notFound();

  // Resolve project name from the same Supabase instance as Flow
  let projectName = null;
  if (board.project_id) {
    const { data: project } = await supabase
      .from("flow_projects")
      .select("name")
      .eq("id", board.project_id)
      .single();
    projectName = project?.name ?? null;
  }

  return <ExcalidrawEditor board={board} projectName={projectName} />;
}
