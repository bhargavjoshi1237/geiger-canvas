"use client";

import { useState, useEffect, useCallback } from "react";
import { Layout, Search, FolderOpen, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Topbar from "@/components/internal/topbar/topbar";
import BoardCard from "@/components/internal/boards/board-card";
import NewBoardDialog from "@/components/internal/boards/new-board-dialog";

export default function Home() {
  const [boards, setBoards] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeProject, setActiveProject] = useState("all");
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();

    const [boardsRes, projectsRes] = await Promise.all([
      supabase
        .from("canvas_boards")
        .select("*")
        .order("updated_at", { ascending: false }),
      supabase
        .from("flow_projects")
        .select("id, name")
        .order("created_at", { ascending: false }),
    ]);

    if (boardsRes.data) setBoards(boardsRes.data);
    if (projectsRes.data) setProjects(projectsRes.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCreateBoard = async ({ name, description, projectId }) => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from("canvas_boards")
      .insert({
        name,
        description,
        project_id: projectId || null,
        user_id: user?.id,
        elements: [],
        app_state: {},
        files: {},
      })
      .select()
      .single();

    if (!error && data) {
      setBoards((prev) => [data, ...prev]);
      setDialogOpen(false);
    }
  };

  const handleDeleteBoard = async (boardId) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("canvas_boards")
      .delete()
      .eq("id", boardId);
    if (!error) {
      setBoards((prev) => prev.filter((b) => b.id !== boardId));
    }
  };

  const projectMap = Object.fromEntries(projects.map((p) => [p.id, p.name]));

  const filteredBoards = boards.filter((b) => {
    const matchesProject =
      activeProject === "all" || b.project_id === activeProject;
    const matchesSearch = (b.name || "")
      .toLowerCase()
      .includes(search.toLowerCase());
    return matchesProject && matchesSearch;
  });

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground font-sans selection:bg-surface-strong">
      <Topbar onNewBoard={() => setDialogOpen(true)} />

      <main className="flex-1 w-full px-6 py-8 max-w-7xl mx-auto">
        {/* Page header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-foreground tracking-tight">
              Boards
            </h1>
            <p className="text-sm text-text-secondary mt-0.5">
              {boards.length} board{boards.length !== 1 ? "s" : ""}
              {projects.length > 0 &&
                ` across ${projects.length} project${
                  projects.length !== 1 ? "s" : ""
                }`}
            </p>
          </div>
          <button
            onClick={() => setDialogOpen(true)}
            className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            New Board
          </button>
        </div>

        {/* Filters row */}
        <div className="flex items-center gap-3 mb-6 flex-wrap">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary pointer-events-none" />
            <input
              type="text"
              placeholder="Search boards..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-surface-subtle border border-border text-foreground text-sm rounded-lg pl-9 pr-4 py-2 focus:outline-none focus:border-border-strong placeholder:text-text-tertiary w-56 transition-colors"
            />
          </div>

          {/* Project filter tabs */}
          {projects.length > 0 && (
            <div className="flex items-center gap-1 bg-surface-subtle border border-border rounded-lg p-1">
              <button
                onClick={() => setActiveProject("all")}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  activeProject === "all"
                    ? "bg-surface-hover text-foreground shadow-sm"
                    : "text-text-secondary hover:text-foreground"
                }`}
              >
                All
              </button>
              {projects.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setActiveProject(p.id)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors max-w-[140px] truncate ${
                    activeProject === p.id
                      ? "bg-surface-hover text-foreground shadow-sm"
                      : "text-text-secondary hover:text-foreground"
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Board grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="h-48 rounded-2xl bg-surface-subtle border border-border animate-pulse"
              />
            ))}
          </div>
        ) : filteredBoards.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-14 h-14 rounded-2xl bg-surface-subtle border border-border flex items-center justify-center mb-4">
              <Layout className="w-7 h-7 text-[#333333]" />
            </div>
            <p className="text-muted-foreground font-medium text-sm">
              {search || activeProject !== "all"
                ? "No boards match your filters"
                : "No boards yet"}
            </p>
            <p className="text-xs text-text-secondary mt-1">
              {search || activeProject !== "all"
                ? "Try adjusting your search or filter"
                : "Create a board to start designing"}
            </p>
            {!search && activeProject === "all" && (
              <button
                onClick={() => setDialogOpen(true)}
                className="mt-6 flex items-center gap-2 bg-surface-subtle border border-border hover:border-border-strong text-muted-foreground hover:text-foreground px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                <Plus className="w-4 h-4" />
                New Board
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredBoards.map((board) => (
              <BoardCard
                key={board.id}
                board={board}
                projectName={projectMap[board.project_id]}
                onDelete={() => handleDeleteBoard(board.id)}
              />
            ))}
          </div>
        )}
      </main>

      <NewBoardDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSubmit={handleCreateBoard}
        projects={projects}
      />
    </div>
  );
}
