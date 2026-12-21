
"use client";

import { useEffect, useState } from "react";

type Project = {
  id: string;
  name: string;
  description: string;
  deadline: string | null;
  status: string;
};

const API = "http://localhost:5000";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  function headers() {
    const token = localStorage.getItem("worksphere_token");
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  }

  async function loadProjects() {
    try {
      const response = await fetch(`${API}/api/projects`, {
        headers: headers(),
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      setProjects(data.projects || []);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not load projects."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProjects();
  }, []);

  async function createProject(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch(`${API}/api/projects`, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({ name, description, deadline }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      setName("");
      setDescription("");
      setDeadline("");
      setMessage("Project created successfully!");
      loadProjects();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Project creation failed."
      );
    }
  }

  async function deleteProject(id: string) {
    if (!confirm("Are you sure you want to delete this project?")) return;

    try {
      const response = await fetch(`${API}/api/projects/${id}`, {
        method: "DELETE",
        headers: headers(),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setMessage("Project deleted successfully.");
      loadProjects();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not delete project."
      );
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6 text-slate-900 md:p-10">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold">Projects</h1>
        <p className="mt-2 text-slate-600">
          Create and manage your organization's projects.
        </p>

        <form
          onSubmit={createProject}
          className="mt-8 space-y-4 rounded-xl bg-white p-6 shadow"
        >
          <h2 className="text-xl font-semibold">Create a project</h2>

          <input
            className="w-full rounded-lg border p-3"
            placeholder="Project name"
            value={name}
            onChange={e => setName(e.target.value)}
            required
          />

          <textarea
            className="w-full rounded-lg border p-3"
            placeholder="Project description"
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={3}
          />

          <label className="block text-sm font-medium">
            Deadline
            <input
              type="date"
              className="mt-2 w-full rounded-lg border p-3"
              value={deadline}
              onChange={e => setDeadline(e.target.value)}
            />
          </label>

          <button
            className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
            type="submit"
          >
            Create Project
          </button>
        </form>

        {message && (
          <p className="mt-4 rounded-lg bg-white p-3 text-sm">{message}</p>
        )}

        <section className="mt-8">
          <h2 className="mb-4 text-xl font-semibold">All Projects</h2>

          {loading ? (
            <p>Loading projects...</p>
          ) : projects.length === 0 ? (
            <p className="rounded-xl bg-white p-6 text-slate-500">
              No projects created yet.
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {projects.map(project => (
                <article
                  key={project.id}
                  className="rounded-xl bg-white p-6 shadow"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-bold">{project.name}</h3>
                    <span className="rounded-full bg-blue-100 px-3 py-1 text-xs text-blue-700">
                      {project.status}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-slate-600">
                    {project.description || "No description provided."}
                  </p>

                  <p className="mt-3 text-sm text-slate-500">
                    Deadline: {project.deadline || "Not set"}
                  </p>

                  <button
                    onClick={() => deleteProject(project.id)}
                    className="mt-5 rounded-lg bg-red-100 px-4 py-2 text-sm text-red-700 hover:bg-red-200"
                  >
                    Delete
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
