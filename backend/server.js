const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "development-only-change-this-secret-before-deploying";
const TASKS_FILE = path.join(__dirname, "tasks.json");
const USERS_FILE = path.join(__dirname, "users.json");

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "20kb" }));

function readJson(file, fallback = []) {
  try {
    if (!fs.existsSync(file)) fs.writeFileSync(file, JSON.stringify(fallback, null, 2));
    return JSON.parse(fs.readFileSync(file, "utf8") || JSON.stringify(fallback));
  } catch (error) {
    console.error(`Could not read ${path.basename(file)}:`, error.message);
    throw new Error("Data storage could not be read");
  }
}
function writeJson(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}
const readTasks = () => readJson(TASKS_FILE);
const writeTasks = (tasks) => writeJson(TASKS_FILE, tasks);
const readUsers = () => readJson(USERS_FILE);
const writeUsers = (users) => writeJson(USERS_FILE, users);

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return { salt, hash };
}
function verifyPassword(password, user) {
  const attempted = crypto.scryptSync(password, user.salt, 64);
  const stored = Buffer.from(user.passwordHash, "hex");
  return stored.length === attempted.length && crypto.timingSafeEqual(stored, attempted);
}
function createToken(user) {
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const header = encode({ alg: "HS256", typ: "JWT" });
  const payload = encode({ sub: user.id, email: user.email, name: user.name, exp: Math.floor(Date.now() / 1000) + 86400 });
  const unsigned = `${header}.${payload}`;
  const signature = crypto.createHmac("sha256", JWT_SECRET).update(unsigned).digest("base64url");
  return `${unsigned}.${signature}`;
}
function authenticate(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return res.status(401).json({ message: "Please log in to continue." });
  try {
    const [headerPart, payloadPart, signature] = token.split(".");
    if (!headerPart || !payloadPart || !signature) throw new Error("Invalid token");
    const expected = crypto.createHmac("sha256", JWT_SECRET).update(`${headerPart}.${payloadPart}`).digest();
    const actual = Buffer.from(signature, "base64url");
    if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) throw new Error("Invalid token");
    const payload = JSON.parse(Buffer.from(payloadPart, "base64url").toString("utf8"));
    if (!payload.sub || payload.exp < Math.floor(Date.now() / 1000)) throw new Error("Expired token");
    const user = readUsers().find((item) => item.id === payload.sub);
    if (!user) throw new Error("Unknown user");
    req.user = { id: user.id, name: user.name, email: user.email };
    next();
  } catch (_) {
    return res.status(401).json({ message: "Your session has expired. Please log in again." });
  }
}

// Authentication: POST /api/auth/signup and POST /api/auth/login
app.post("/api/auth/signup", (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (name.length < 2) return res.status(400).json({ message: "Please enter your full name." });
    if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: "Please enter a valid email address." });
    if (password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters." });
    const users = readUsers();
    if (users.some((user) => user.email === email)) return res.status(409).json({ message: "An account with this email already exists. Please log in." });
    const credentials = hashPassword(password);
    const user = { id: crypto.randomUUID(), name, email, salt: credentials.salt, passwordHash: credentials.hash, createdAt: new Date().toISOString() };
    users.push(user);
    writeUsers(users);
    return res.status(201).json({ message: "Account created successfully. You can now log in." });
  } catch (error) {
    console.error("Signup error:", error.message);
    return res.status(500).json({ message: "Could not create your account. Please try again." });
  }
});

app.post("/api/auth/login", (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const user = readUsers().find((item) => item.email === email);
    if (!user || !verifyPassword(password, user)) return res.status(401).json({ message: "Incorrect email or password." });
    const safeUser = { id: user.id, name: user.name, email: user.email };
    return res.json({ message: "Login successful.", token: createToken(safeUser), user: safeUser });
  } catch (error) {
    console.error("Login error:", error.message);
    return res.status(500).json({ message: "Could not log in. Please try again." });
  }
});

app.get("/api/auth/me", authenticate, (req, res) => res.json({ user: req.user }));

// Each user's tasks are isolated from every other account.
app.get("/api/tasks", authenticate, (req, res) => res.json(readTasks().filter((task) => task.userId === req.user.id)));
app.post("/api/tasks", authenticate, (req, res) => {
  const title = String(req.body.title || "").trim();
  const priority = ["low", "medium", "high"].includes(req.body.priority) ? req.body.priority : "medium";
  if (!title) return res.status(400).json({ message: "Task title is required." });
  const tasks = readTasks();
  const task = { id: Date.now() + Math.floor(Math.random() * 1000), userId: req.user.id, title, priority, completed: false, createdAt: new Date().toISOString() };
  tasks.unshift(task);
  writeTasks(tasks);
  return res.status(201).json(task);
});
app.patch("/api/tasks/:id", authenticate, (req, res) => {
  const tasks = readTasks();
  const task = tasks.find((item) => item.id === Number(req.params.id) && item.userId === req.user.id);
  if (!task) return res.status(404).json({ message: "Task not found." });
  if (typeof req.body.completed === "boolean") task.completed = req.body.completed;
  if (typeof req.body.title === "string" && req.body.title.trim()) task.title = req.body.title.trim();
  if (["low", "medium", "high"].includes(req.body.priority)) task.priority = req.body.priority;
  writeTasks(tasks);
  return res.json(task);
});
app.delete("/api/tasks/:id", authenticate, (req, res) => {
  const tasks = readTasks();
  const remaining = tasks.filter((item) => !(item.id === Number(req.params.id) && item.userId === req.user.id));
  if (remaining.length === tasks.length) return res.status(404).json({ message: "Task not found." });
  writeTasks(remaining);
  return res.status(204).end();
});

app.get("/api/health", (_, res) => res.json({ status: "ok", app: "TaskFlow API" }));
app.listen(PORT, () => console.log(`TaskFlow API running at http://localhost:${PORT}`));
