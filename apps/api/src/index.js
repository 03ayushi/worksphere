
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const {
  authenticateToken,
  authorizeRoles,
} = require("./middleware/authorize");

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  console.error("JWT_SECRET is missing from .env");
  process.exit(1);
}

app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:3001"],
  })
);

app.use(express.json());

// Temporary in-memory storage.
// Data will reset whenever the backend restarts.
let users = [];
let organizations = [];
let projects = [];
let tasks = [];

const allowedRoles = [
  "platform_admin",
  "organization_owner",
  "project_manager",
  "team_member",
];

function createToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId,
    },
    JWT_SECRET,
    { expiresIn: "1d" }
  );
}

function safeUser(user) {
  const { password, ...userWithoutPassword } = user;
  return userWithoutPassword;
}

function adminOnly(req, res, next) {
  if (req.user.role !== "platform_admin") {
    return res.status(403).json({
      success: false,
      message: "Platform administrator access required.",
    });
  }
  next();
}

function organizationOnly(req, res, next) {
  if (!req.user.organizationId) {
    return res.status(403).json({
      success: false,
      message: "Organization access required.",
    });
  }
  next();
}

function sameOrganization(resource, user) {
  return resource.organizationId === user.organizationId;
}

// HEALTH CHECK
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "WorkSphere API is running!",
  });
});

// REGISTER
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email, password and role.",
      });
    }

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 6 characters.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = users.find(
      user => user.email === normalizedEmail
    );

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = {
      id: Date.now().toString(),
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role,
      organizationId:
        role === "platform_admin" ? null : "org_demo",
      createdAt: new Date().toISOString(),
    };

    users.push(user);

    const token = createToken(user);

    res.status(201).json({
      success: true,
      message: "Registration successful.",
      token,
      user: safeUser(user),
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({
      success: false,
      message: "Registration failed.",
    });
  }
});

// LOGIN
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const user = users.find(
      item => item.email === normalizedEmail
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = createToken(user);

    res.json({
      success: true,
      message: "Login successful.",
      token,
      user: safeUser(user),
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Login failed.",
    });
  }
});

// CURRENT USER
app.get("/api/auth/me", authenticateToken, (req, res) => {
  const user = users.find(item => item.id === req.user.id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  res.json({
    success: true,
    user: safeUser(user),
  });
});

// ROLE DASHBOARD ROUTES
app.get(
  "/api/dashboard/admin",
  authenticateToken,
  authorizeRoles("platform_admin"),
  (req, res) => {
    res.json({
      success: true,
      message: "Welcome to the Platform Admin Dashboard.",
    });
  }
);

app.get(
  "/api/dashboard/owner",
  authenticateToken,
  authorizeRoles("organization_owner"),
  organizationOnly,
  (req, res) => {
    res.json({
      success: true,
      message: "Welcome to the Organization Owner Dashboard.",
    });
  }
);

app.get(
  "/api/dashboard/manager",
  authenticateToken,
  authorizeRoles("project_manager"),
  organizationOnly,
  (req, res) => {
    res.json({
      success: true,
      message: "Welcome to the Project Manager Dashboard.",
    });
  }
);

app.get(
  "/api/dashboard/member",
  authenticateToken,
  authorizeRoles("team_member"),
  organizationOnly,
  (req, res) => {
    res.json({
      success: true,
      message: "Welcome to the Team Member Dashboard.",
    });
  }
);

// ADMIN STATISTICS
app.get(
  "/api/admin/stats",
  authenticateToken,
  adminOnly,
  (req, res) => {
    res.json({
      success: true,
      stats: {
        totalUsers: users.length,
        totalOrganizations: organizations.length,
        totalProjects: projects.length,
        totalTasks: tasks.length,
      },
    });
  }
);

// ADMIN: GET USERS
app.get(
  "/api/admin/users",
  authenticateToken,
  adminOnly,
  (req, res) => {
    res.json({
      success: true,
      users: users.map(safeUser),
    });
  }
);

// ADMIN: GET ORGANIZATIONS
app.get(
  "/api/admin/organizations",
  authenticateToken,
  adminOnly,
  (req, res) => {
    res.json({
      success: true,
      organizations,
    });
  }
);

// ADMIN: CREATE ORGANIZATION
app.post(
  "/api/admin/organizations",
  authenticateToken,
  adminOnly,
  (req, res) => {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Organization name is required.",
      });
    }

    const organization = {
      id: Date.now().toString(),
      name: name.trim(),
      createdAt: new Date().toISOString(),
    };

    organizations.push(organization);

    res.status(201).json({
      success: true,
      message: "Organization created.",
      organization,
    });
  }
);

// ADMIN: DELETE ORGANIZATION
app.delete(
  "/api/admin/organizations/:id",
  authenticateToken,
  adminOnly,
  (req, res) => {
    const organization = organizations.find(
      item => item.id === req.params.id
    );

    if (!organization) {
      return res.status(404).json({
        success: false,
        message: "Organization not found.",
      });
    }

    organizations = organizations.filter(
      item => item.id !== req.params.id
    );

    res.json({
      success: true,
      message: "Organization deleted.",
    });
  }
);

// CREATE PROJECT
app.post(
  "/api/projects",
  authenticateToken,
  authorizeRoles("organization_owner", "project_manager"),
  organizationOnly,
  (req, res) => {
    const { name, description, status } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Project name is required.",
      });
    }

    const project = {
      id: Date.now().toString(),
      name: name.trim(),
      description: description || "",
      status: status || "active",
      organizationId: req.user.organizationId,
      createdBy: req.user.id,
      createdAt: new Date().toISOString(),
    };

    projects.push(project);

    res.status(201).json({
      success: true,
      message: "Project created successfully.",
      project,
    });
  }
);

// GET PROJECTS
app.get(
  "/api/projects",
  authenticateToken,
  organizationOnly,
  (req, res) => {
    const organizationProjects = projects.filter(project =>
      sameOrganization(project, req.user)
    );

    res.json({
      success: true,
      projects: organizationProjects,
    });
  }
);

// UPDATE PROJECT
app.put(
  "/api/projects/:id",
  authenticateToken,
  authorizeRoles("organization_owner", "project_manager"),
  organizationOnly,
  (req, res) => {
    const project = projects.find(
      item =>
        item.id === req.params.id &&
        sameOrganization(item, req.user)
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    const { name, description, status } = req.body;

    if (name !== undefined) project.name = name;
    if (description !== undefined) {
      project.description = description;
    }
    if (status !== undefined) project.status = status;

    res.json({
      success: true,
      message: "Project updated.",
      project,
    });
  }
);

// DELETE PROJECT
app.delete(
  "/api/projects/:id",
  authenticateToken,
  authorizeRoles("organization_owner", "project_manager"),
  organizationOnly,
  (req, res) => {
    const project = projects.find(
      item =>
        item.id === req.params.id &&
        sameOrganization(item, req.user)
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    projects = projects.filter(
      item => item.id !== req.params.id
    );

    tasks = tasks.filter(
      task => task.projectId !== req.params.id
    );

    res.json({
      success: true,
      message: "Project and its tasks deleted.",
    });
  }
);

// TEAM MEMBERS FOR TASK ASSIGNMENT
app.get(
  "/api/team/users",
  authenticateToken,
  authorizeRoles("organization_owner", "project_manager"),
  organizationOnly,
  (req, res) => {
    const teamUsers = users
      .filter(
        user =>
          user.organizationId === req.user.organizationId &&
          user.role !== "platform_admin"
      )
      .map(safeUser);

    res.json({
      success: true,
      users: teamUsers,
    });
  }
);

// CREATE TASK
app.post(
  "/api/tasks",
  authenticateToken,
  authorizeRoles("organization_owner", "project_manager"),
  organizationOnly,
  (req, res) => {
    const {
      title,
      description,
      projectId,
      assignedTo,
      status,
      priority,
      dueDate,
    } = req.body;

    if (!title || !title.trim() || !projectId) {
      return res.status(400).json({
        success: false,
        message: "Task title and project are required.",
      });
    }

    const project = projects.find(
      item =>
        item.id === projectId &&
        sameOrganization(item, req.user)
    );

    if (!project) {
      return res.status(400).json({
        success: false,
        message: "Select a valid project.",
      });
    }

    if (assignedTo) {
      const assignee = users.find(
        user =>
          user.id === assignedTo &&
          user.organizationId === req.user.organizationId
      );

      if (!assignee || assignee.role === "platform_admin") {
        return res.status(400).json({
          success: false,
          message: "Select a valid team member.",
        });
      }
    }

    const task = {
      id: Date.now().toString(),
      title: title.trim(),
      description: description || "",
      projectId,
      assignedTo: assignedTo || null,
      status: status || "todo",
      priority: priority || "medium",
      dueDate: dueDate || null,
      organizationId: req.user.organizationId,
      createdBy: req.user.id,
      createdAt: new Date().toISOString(),
    };

    tasks.push(task);

    res.status(201).json({
      success: true,
      message: "Task created successfully.",
      task,
    });
  }
);

// GET TASKS
app.get(
  "/api/tasks",
  authenticateToken,
  organizationOnly,
  (req, res) => {
    const organizationTasks = tasks.filter(task =>
      sameOrganization(task, req.user)
    );

    res.json({
      success: true,
      tasks: organizationTasks,
    });
  }
);

// UPDATE TASK STATUS
app.patch(
  "/api/tasks/:id/status",
  authenticateToken,
  authorizeRoles(
    "organization_owner",
    "project_manager",
    "team_member"
  ),
  organizationOnly,
  (req, res) => {
    const { status } = req.body;

    const allowedStatuses = [
      "todo",
      "in_progress",
      "completed",
      "blocked",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task status.",
      });
    }

    const task = tasks.find(
      item =>
        item.id === req.params.id &&
        sameOrganization(item, req.user)
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    if (
      req.user.role === "team_member" &&
      task.assignedTo !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only update tasks assigned to you.",
      });
    }

    task.status = status;

    res.json({
      success: true,
      message: "Task status updated.",
      task,
    });
  }
);

// DELETE TASK
app.delete(
  "/api/tasks/:id",
  authenticateToken,
  authorizeRoles("organization_owner", "project_manager"),
  organizationOnly,
  (req, res) => {
    const task = tasks.find(
      item =>
        item.id === req.params.id &&
        sameOrganization(item, req.user)
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    tasks = tasks.filter(
      item => item.id !== req.params.id
    );

    res.json({
      success: true,
      message: "Task deleted.",
    });
  }
);

// 404 HANDLER
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found.",
  });
});

// ERROR HANDLER
app.use((error, req, res, next) => {
  console.error(error);

  res.status(500).json({
    success: false,
    message: "Internal server error.",
  });
});

// START SERVER
app.listen(PORT, () => {
  console.log(`WorkSphere API running on http://localhost:${PORT}`);
});
