import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const app = express();
app.use(express.json());

const JWT_SECRET = "my_super_jwt_secret_key_2026";

// 1. In-memory array acting as our temporary database
let users = [];

// Helper function to dynamically seed users with properly hashed passwords on your machine
const seedUsers = async () => {
  const hashedPassword = await bcrypt.hash("password123", 10);
  const hashedAdminPassword = await bcrypt.hash("admin123", 10);

  users = [
    {
      id: 1,
      username: "johndoe",
      email: "john@test.com",
      password: hashedPassword,
      role: "user",
    },
    {
      id: 2,
      username: "bossadmin",
      email: "admin@test.com",
      password: hashedAdminPassword,
      role: "admin",
    },
  ];
  console.log("Database simulation loaded into RAM.");
};

// Execute seeding
seedUsers();

// =========================================================================
// MIDDLEWARES
// =========================================================================

const authenticateJWT = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Access denied. Token missing." });
  }

  try {
    const verified = jwt.verify(token, JWT_SECRET);
    req.user = verified;
    next();
  } catch (error) {
    res.status(403).json({ error: "Invalid or expired token." });
  }
};

const authorizeRole = (requiredRole) => {
  return (req, res, next) => {
    if (!req.user || req.user.role !== requiredRole) {
      return res
        .status(403)
        .json({ error: "Access denied. Administrator privileges required." });
    }
    next();
  };
};

// =========================================================================
// ROUTES
// =========================================================================

app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const user = users.find((u) => u.email === email);
  if (!user) {
    return res.status(400).json({ error: "Invalid email or password." });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(400).json({ error: "Invalid email or password." });
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: "15m" },
  );

  res.status(200).json({ message: "Login successful.", token });
});

app.post("/update-email", authenticateJWT, (req, res) => {
  const { newEmail } = req.body;

  if (!newEmail) {
    return res.status(400).json({ error: "New email is required." });
  }

  const user = users.find((u) => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ error: "User not found." });
  }

  user.email = newEmail;

  res.status(200).json({
    message: "Email updated successfully.",
    user: { id: user.id, username: user.username, email: user.email },
  });
});

app.post("/delete-account", authenticateJWT, (req, res) => {
  const userExists = users.some((u) => u.id === req.user.id);

  if (!userExists) {
    return res.status(404).json({ error: "User not found." });
  }

  users = users.filter((u) => u.id !== req.user.id);
  res.status(200).json({ message: "Account deleted successfully." });
});

app.post(
  "/update-role",
  authenticateJWT,
  authorizeRole("admin"),
  (req, res) => {
    const { userId, newRole } = req.body;

    if (!userId || !newRole) {
      return res
        .status(400)
        .json({ error: "User ID and new role are required." });
    }

    const user = users.find((u) => u.id === parseInt(userId));
    if (!user) {
      return res.status(404).json({ error: "User to update not found." });
    }

    user.role = newRole;
    res
      .status(200)
      .json({ message: `User role updated to ${newRole} successfully.` });
  },
);

app.post("/refresh-token", authenticateJWT, (req, res) => {
  const user = users.find((u) => u.id === req.user.id);

  if (!user) {
    return res.status(404).json({ error: "User not found." });
  }

  const newToken = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: "15m" },
  );

  res
    .status(200)
    .json({ message: "Token refreshed successfully.", token: newToken });
});

const PORT = 3333;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
