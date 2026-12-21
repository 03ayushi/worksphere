
"use client";

import { useEffect, useState } from "react";

type Role =
  | "platform_admin"
  | "organization_owner"
  | "project_manager"
  | "team_member";

type Props = {
  expectedRole: Role;
};

type User = {
  name: string;
  email: string;
  role: Role;
};

const roleDetails = {
  platform_admin: {
    title: "Platform Admin Dashboard",
    features: [
      { name: "Manage Organizations", path: "/admin" },
      { name: "Manage Users", path: "/admin" },
      { name: "Platform Overview", path: "/admin" },
    ],
    api: "/api/dashboard/admin",
  },
  organization_owner: {
    title: "Organization Owner Dashboard",
    features: [
      { name: "Manage Teams", path: "/owner" },
      { name: "Manage Projects", path: "/projects" },
      { name: "Organization Reports", path: "/owner" },
    ],
    api: "/api/dashboard/owner",
  },
  project_manager: {
    title: "Project Manager Dashboard",
    features: [
      { name: "Create Projects", path: "/projects" },
      { name: "Assign Tasks", path: "/tasks" },
      { name: "Track Progress", path: "/tasks" },
    ],
    api: "/api/dashboard/manager",
  },
  team_member: {
    title: "Team Member Dashboard",
    features: [
      { name: "My Tasks", path: "/tasks" },
      { name: "Update Task Status", path: "/tasks" },
      { name: "View Projects", path: "/projects" },
    ],
    api: "/api/dashboard/member",
  },
};

export default function RoleDashboard({ expectedRole }: Props) {
  const [user, setUser] = useState<User | null>(null);
  const [message, setMessage] = useState("Loading dashboard...");

  useEffect(() => {
    async function loadDashboard() {
      const token = localStorage.getItem("worksphere_token");

      if (!token) {
        window.location.href = "/";
        return;
      }

      try {
        const response = await fetch("http://localhost:5000/api/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!response.ok) {
          throw new Error("Please log in again.");
        }

        const data = await response.json();
        const currentUser = data.user;

        if (currentUser.role !== expectedRole) {
          setMessage("You do not have permission to view this dashboard.");
          return;
        }

        setUser(currentUser);

        const dashboardResponse = await fetch(
          `http://localhost:5000${roleDetails[expectedRole].api}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const dashboardData = await dashboardResponse.json();

        if (!dashboardResponse.ok) {
          throw new Error(
            dashboardData.message || "Could not load dashboard information."
          );
        }

        setMessage(dashboardData.message);
      } catch (error) {
        setMessage(
          error instanceof Error ? error.message : "Something went wrong."
        );
      }
    }

    loadDashboard();
  }, [expectedRole]);

  function logout() {
    localStorage.removeItem("worksphere_token");
    localStorage.removeItem("worksphere_user");
    window.location.href = "/";
  }

  if (!user) {
    return <main className="p-10">{message}</main>;
  }

  const details = roleDetails[expectedRole];

  return (
    <main className="min-h-screen bg-gray-100 p-8 text-gray-900">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">{details.title}</h1>
            <p className="mt-2 text-gray-600">Welcome, {user.name}</p>
          </div>

          <button
            onClick={logout}
            className="rounded-lg bg-red-600 px-5 py-2 text-white"
          >
            Logout
          </button>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {details.features.map((feature, index) => (
            <button
              key={`${feature.name}-${index}`}
              onClick={() => {
                window.location.href = feature.path;
              }}
              className="rounded-xl bg-white p-6 text-left shadow transition hover:shadow-lg hover:bg-blue-50"
            >
              <h2 className="font-semibold">{feature.name}</h2>
              <p className="mt-2 text-sm text-blue-600">
                Open →
              </p>
            </button>
          ))}
        </div>

        <p className="mt-6 text-sm text-gray-600">{message}</p>
      </div>
    </main>
  );
}
