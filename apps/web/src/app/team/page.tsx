
"use client";

import { useState } from "react";

type Member = {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
};

export default function TeamPage() {
  const [members, setMembers] = useState<Member[]>([
    {
      id: 1,
      name: "Ayushi Suryawanshi",
      email: "ayushi@example.com",
      role: "Admin",
      status: "Active",
    },
    {
      id: 2,
      name: "Rahul Sharma",
      email: "rahul@example.com",
      role: "Developer",
      status: "Active",
    },
    {
      id: 3,
      name: "Priya Verma",
      email: "priya@example.com",
      role: "Designer",
      status: "Active",
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Team Member");
  const [message, setMessage] = useState("");

  function addMember(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!name.trim() || !email.trim()) {
      setMessage("Please enter name and email.");
      return;
    }

    const newMember: Member = {
      id: Date.now(),
      name,
      email,
      role,
      status: "Active",
    };

    setMembers((previous) => [...previous, newMember]);

    setName("");
    setEmail("");
    setRole("Team Member");
    setMessage("");
    setShowForm(false);
  }

  function removeMember(id: number) {
    setMembers((previous) =>
      previous.filter((member) => member.id !== id)
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-10">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              Team Management
            </h1>
            <p className="mt-2 text-gray-500">
              Manage your team members and their roles.
            </p>
          </div>

          <button
            onClick={() => {
              setShowForm(!showForm);
              setMessage("");
            }}
            className="rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800"
          >
            {showForm ? "Close Form" : "+ Add Team Member"}
          </button>
        </div>

        {/* Summary */}
        <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-gray-500">Total Members</p>
            <h2 className="mt-2 text-3xl font-bold text-blue-700">
              {members.length}
            </h2>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-gray-500">Active Members</p>
            <h2 className="mt-2 text-3xl font-bold text-green-600">
              {members.filter((m) => m.status === "Active").length}
            </h2>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-gray-500">Team Roles</p>
            <h2 className="mt-2 text-3xl font-bold text-purple-700">
              {new Set(members.map((m) => m.role)).size}
            </h2>
          </div>
        </div>

        {/* Add Member Form */}
        {showForm && (
          <div className="mb-8 rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-bold text-slate-800">
              Add New Member
            </h2>

            <form onSubmit={addMember} className="space-y-4">
              <div>
                <label className="mb-2 block font-medium text-gray-700">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter full name"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3"
                />
              </div>

              <div>
                <label className="mb-2 block font-medium text-gray-700">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email address"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3"
                />
              </div>

              <div>
                <label className="mb-2 block font-medium text-gray-700">
                  Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3"
                >
                  <option>Team Member</option>
                  <option>Project Manager</option>
                  <option>Developer</option>
                  <option>Designer</option>
                  <option>Auditor</option>
                </select>
              </div>

              {message && (
                <p className="text-sm text-red-600">{message}</p>
              )}

              <button
                type="submit"
                className="rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800"
              >
                Save Member
              </button>
            </form>
          </div>
        )}

        {/* Members List */}
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-xl font-bold text-slate-800">
            All Team Members
          </h2>

          {members.length === 0 ? (
            <p className="py-8 text-center text-gray-500">
              No team members yet.
            </p>
          ) : (
            <div className="space-y-4">
              {members.map((member) => (
                <div
                  key={member.id}
                  className="flex flex-col justify-between gap-4 rounded-lg border border-gray-200 p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <h3 className="text-lg font-semibold text-slate-800">
                      {member.name}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      {member.email}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                        {member.role}
                      </span>

                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                        {member.status}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => removeMember(member.id)}
                    className="rounded-lg border border-red-200 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </main>
  );
}
