
"use client";

import { useState } from "react";

export default function Dashboard() {
  const [activePage, setActivePage] = useState("Dashboard");

  const menuItems = ["Dashboard", "Projects", "Tasks", "Team"];

  return (
    <main className="flex min-h-screen bg-slate-100">

      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 p-6 text-white">
        <h1 className="mb-10 text-2xl font-bold text-blue-400">
          WorkSphere
        </h1>

        <nav className="space-y-3">
          {menuItems.map((item) => (
            <button
              key={item}
onClick={() => {
  window.location.href =
    item === "Dashboard"
      ? "/dashboard"
      : `/${item.toLowerCase()}`;
}}              className={`w-full rounded-lg px-4 py-3 text-left ${
                activePage === item
                  ? "bg-blue-600 text-white"
                  : "text-gray-300 hover:bg-slate-800"
              }`}
            >
              {item}
            </button>
          ))}
        </nav>

        <p className="mt-16 text-sm text-gray-400">
          Workspace Management
        </p>
      </aside>

      {/* Main Content */}
      <section className="flex-1 p-8">

        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-slate-800">
              {activePage}
            </h2>
            <p className="mt-2 text-gray-500">
              Welcome to your WorkSphere workspace!
            </p>
          </div>

          <div className="rounded-full bg-blue-100 px-5 py-3 font-semibold text-blue-700">
            Admin
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-gray-500">Total Projects</p>
            <h3 className="mt-3 text-3xl font-bold text-blue-700">12</h3>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-gray-500">Active Tasks</p>
            <h3 className="mt-3 text-3xl font-bold text-green-600">28</h3>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-gray-500">Team Members</p>
            <h3 className="mt-3 text-3xl font-bold text-purple-700">8</h3>
          </div>

        </div>

        {/* Recent Activity */}
        <div className="mt-8 rounded-xl bg-white p-6 shadow-sm">
          <h3 className="mb-5 text-xl font-bold text-slate-800">
            Recent Activity
          </h3>

          <div className="space-y-4 text-gray-600">
            <p>✓ New project created</p>
            <p>✓ Task assigned to a team member</p>
            <p>✓ Project status updated</p>
            <p>✓ New team member joined</p>
          </div>
        </div>

      </section>
    </main>
  );
}
