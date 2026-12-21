
"use client";

import { useState, type FormEvent } from "react";

const API_URL = "http://localhost:5000";

type Role =
  | "platform_admin"
  | "organization_owner"
  | "project_manager"
  | "team_member";

type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
};

const dashboardRoutes: Record<Role, string> = {
  platform_admin: "/admin",
  organization_owner: "/owner",
  project_manager: "/manager",
  team_member: "/member",
};

export default function Home() {
  const [mode, setMode] = useState<"login" | "register">("register");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [role, setRole] = useState<Role>("team_member");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | ""
  >("");

  const [loading, setLoading] = useState(false);

  function switchMode() {
    setMode(mode === "register" ? "login" : "register");
    setMessage("");
    setMessageType("");
    setPassword("");
    setConfirmPassword("");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    if (!email.trim() || !password) {
      setMessage("Please enter your email and password.");
      setMessageType("error");
      return;
    }

    if (mode === "register") {
      if (!name.trim()) {
        setMessage("Please enter your full name.");
        setMessageType("error");
        return;
      }

      if (password.length < 8) {
        setMessage("Password must be at least 8 characters.");
        setMessageType("error");
        return;
      }

      if (password !== confirmPassword) {
        setMessage("Passwords do not match.");
        setMessageType("error");
        return;
      }
    }

    setLoading(true);

    try {
      const endpoint =
        mode === "register"
          ? "/api/auth/register"
          : "/api/auth/login";

      const requestBody =
        mode === "register"
          ? {
              name: name.trim(),
              email: email.trim(),
              password,
              role,
            }
          : {
              email: email.trim(),
              password,
            };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Something went wrong.");
        setMessageType("error");
        return;
      }

      const user: User = data.user;

      if (!data.token || !user?.role || !dashboardRoutes[user.role]) {
        setMessage("The server returned an invalid login response.");
        setMessageType("error");
        return;
      }

      // Store authentication token.
      localStorage.setItem("worksphere_token", data.token);

      // Store basic user details for the frontend.
      localStorage.setItem("worksphere_user", JSON.stringify(user));

      setMessage(data.message || "Success!");
      setMessageType("success");

      // Redirect according to the user's role.
      window.location.href = dashboardRoutes[user.role];

    } catch (error) {
      console.error("Authentication error:", error);

      setMessage(
        "Backend connection failed. Please check whether the server is running."
      );
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">

      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">

        {/* Logo */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-blue-700">
            WorkSphere
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage projects. Connect teams. Get work done.
          </p>
        </div>

        {/* Heading */}
        <h2 className="text-2xl font-bold text-slate-800">
          {mode === "register"
            ? "Create Your Account"
            : "Welcome Back!"}
        </h2>

        <p className="mb-6 mt-2 text-sm text-slate-500">
          {mode === "register"
            ? "Register to start using WorkSphere."
            : "Login to access your workspace."}
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Full Name */}
          {mode === "register" && (
            <div>
              <label
                htmlFor="name"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Full Name
              </label>

              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                autoComplete="name"
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          )}

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Email Address
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Role */}
          {mode === "register" && (
            <div>
              <label
                htmlFor="role"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Select Your Role
              </label>

              <select
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="team_member">Team Member</option>

                <option value="project_manager">
                  Project Manager
                </option>

                <option value="organization_owner">
                  Organization Owner
                </option>

                <option value="platform_admin">
                  Platform Administrator
                </option>
              </select>
            </div>
          )}

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Password
            </label>

            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete={
                mode === "register"
                  ? "new-password"
                  : "current-password"
              }
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Confirm Password */}
          {mode === "register" && (
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Confirm Password
              </label>

              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                autoComplete="new-password"
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          )}

          {/* Message */}
          {message && (
            <div
              role="alert"
              className={`rounded-lg p-3 text-sm ${
                messageType === "success"
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {message}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? "Please wait..."
              : mode === "register"
                ? "Create Account"
                : "Login"}
          </button>

        </form>

        {/* Switch Login / Registration */}
        <div className="mt-6 text-center text-sm text-slate-600">

          {mode === "register"
            ? "Already have an account?"
            : "Don't have an account?"}

          <button
            type="button"
            onClick={switchMode}
            className="ml-2 font-semibold text-blue-600 hover:underline"
          >
            {mode === "register" ? "Login" : "Register"}
          </button>

        </div>

        <p className="mt-8 text-center text-xs text-slate-400">
          © 2026 WorkSphere. All rights reserved.
        </p>

      </div>
    </main>
  );
}
