
"use client";

import { useEffect, useState } from "react";

const API = "http://localhost:5000";

type Project = {
  id: string;
  name: string;
};

type TeamUser = {
  id: string;
  name: string;
  email: string;
};

type Task = {
  id: string;
  title: string;
  projectId: string;
  assignedTo: string;
  assignedName: string;
  priority: string;
  dueDate: string | null;
  status: string;
};

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [team, setTeam] = useState<TeamUser[]>([]);

  const [title, setTitle] = useState("");
  const [projectId, setProjectId] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  function headers() {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("worksphere_token")}`,
    };
  }

  async function loadData() {
    try {
      const [taskResponse, projectResponse, teamResponse] =
        await Promise.all([
          fetch(`${API}/api/tasks`, { headers: headers() }),
          fetch(`${API}/api/projects`, { headers: headers() }),
          fetch(`${API}/api/team/users`, { headers: headers() }),
        ]);

      const taskData = await taskResponse.json();
      const projectData = await projectResponse.json();
      const teamData = await teamResponse.json();

      if (!taskResponse.ok) throw new Error(taskData.message);
      if (!projectResponse.ok) throw new Error(projectData.message);
      if (!teamResponse.ok) throw new Error(teamData.message);

      setTasks(taskData.tasks || []);
      setProjects(projectData.projects || []);
      setTeam(teamData.users || []);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not load data."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function createTask(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch(`${API}/api/tasks`, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({
          title,
          projectId,
          assignedTo,
          priority,
          dueDate,
        }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      setTitle("");
      setProjectId("");
      setAssignedTo("");
      setPriority("Medium");
      setDueDate("");

      setMessage("Task created successfully!");
      loadData();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Task creation failed."
      );
    }
  }

  async function updateStatus(id: string, status: string) {
    try {
      const response = await fetch(`${API}/api/tasks/${id}/status`, {
        method: "PATCH",
        headers: headers(),
        body: JSON.stringify({ status }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      setMessage("Task status updated.");
      loadData();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not update task."
      );
    }
  }

  async function deleteTask(id: string) {
    if (!confirm("Delete this task?")) return;

    try {
      const response = await fetch(`${API}/api/tasks/${id}`, {
        method: "DELETE",
        headers: headers(),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      setMessage("Task deleted.");
      loadData();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not delete task."
      );
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6 text-slate-900 md:p-10">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold">Tasks</h1>
        <p className="mt-2 text-slate-600">
          Create tasks, assign team members and track progress.
        </p>

        <form
          onSubmit={createTask}
          className="mt-8 space-y-4 rounded-xl bg-white p-6 shadow"
        >
          <h2 className="text-xl font-semibold">Create a task</h2>

          <input
            className="w-full rounded-lg border p-3"
            placeholder="Task title"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
          />

          <select
            className="w-full rounded-lg border p-3"
            value={projectId}
            onChange={e => setProjectId(e.target.value)}
            required
          >
            <option value="">Select project</option>
            {projects.map(project => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>

          <select
            className="w-full rounded-lg border p-3"
            value={assignedTo}
            onChange={e => setAssignedTo(e.target.value)}
            required
          >
            <option value="">Assign to team member</option>
            {team.map(user => (
              <option key={user.id} value={user.id}>
                {user.name} ({user.email})
              </option>
            ))}
          </select>

          <select
            className="w-full rounded-lg border p-3"
            value={priority}
            onChange={e => setPriority(e.target.value)}
          >
            <option value="Low">Low priority</option>
            <option value="Medium">Medium priority</option>
            <option value="High">High priority</option>
          </select>

          <label className="block text-sm font-medium">
            Due date
            <input
              type="date"
              className="mt-2 w-full rounded-lg border p-3"
              value={dueDate}
              onChange={e => setDueDate(e.target.value)}
            />
          </label>

          <button
            type="submit"
            disabled={!projects.length || !team.length}
            className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Create Task
          </button>

          {!projects.length && (
            <p className="text-sm text-red-600">
              Create a project before creating tasks.
            </p>
          )}
        </form>

        {message && (
          <p className="mt-4 rounded-lg bg-white p-3 text-sm">{message}</p>
        )}

        <section className="mt-8">
          <h2 className="mb-4 text-xl font-semibold">All Tasks</h2>

          {loading ? (
            <p>Loading tasks...</p>
          ) : tasks.length === 0 ? (
            <p className="rounded-xl bg-white p-6 text-slate-500">
              No tasks created yet.
            </p>
          ) : (
            <div className="space-y-4">
              {tasks.map(task => (
                <article
                  key={task.id}
                  className="rounded-xl bg-white p-5 shadow"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold">{task.title}</h3>
                      <p className="mt-1 text-sm text-slate-600">
                        Assigned to: {task.assignedName}
                      </p>
                      <p className="text-sm text-slate-500">
                        Priority: {task.priority} | Due:{" "}
                        {task.dueDate || "Not set"}
                      </p>
                    </div>

                    <span className="rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-700">
                      {task.status}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-3">
                    <select
                      className="rounded-lg border p-2 text-sm"
                      value={task.status}
                      onChange={e => updateStatus(task.id, e.target.value)}
                    >
                      <option>Pending</option>
                      <option>In Progress</option>
                      <option>Completed</option>
                    </select>

                    <button
                      onClick={() => deleteTask(task.id)}
                      className="rounded-lg bg-red-100 px-4 py-2 text-sm text-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
