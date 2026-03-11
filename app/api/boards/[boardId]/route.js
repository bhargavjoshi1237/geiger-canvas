import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// GET /api/boards/[boardId]  — load a single board
export async function GET(request, { params }) {
  try {
    const { boardId } = await params;
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data, error } = await supabase
      .from("canvas_boards")
      .select("*, flow_projects(id, name)")
      .eq("id", boardId)
      .eq("user_id", user.id)
      .single();

    if (error) return NextResponse.json({ error: "Not Found" }, { status: 404 });

    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// PATCH /api/boards/[boardId]  — save canvas elements / rename
export async function PATCH(request, { params }) {
  try {
    const { boardId } = await params;
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const updates = { updated_at: new Date().toISOString() };

    // Only include fields that were actually sent
    if ("elements" in body)    updates.elements    = body.elements;
    if ("app_state" in body)   updates.app_state   = body.app_state;
    if ("files" in body)       updates.files       = body.files;
    if ("name" in body)        updates.name        = body.name;
    if ("description" in body) updates.description = body.description;
    if ("project_id" in body)  updates.project_id  = body.project_id;

    const { data, error } = await supabase
      .from("canvas_boards")
      .update(updates)
      .eq("id", boardId)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// DELETE /api/boards/[boardId]  — remove a board
export async function DELETE(request, { params }) {
  try {
    const { boardId } = await params;
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { error } = await supabase
      .from("canvas_boards")
      .delete()
      .eq("id", boardId)
      .eq("user_id", user.id);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
