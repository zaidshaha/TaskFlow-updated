import { useCallback, useEffect, useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Tasks from "./pages/Tasks";
import Completed from "./pages/Completed";
import About from "./pages/About";
import AuthPage from "./pages/AuthPage";
import { apiRequest, getToken } from "./services/api";

function ProtectedApp({ user, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [taskError, setTaskError] = useState("");

  const loadTasks = useCallback(async () => {
    setLoadingTasks(true);
    try {
      const result = await apiRequest("/tasks");
      setTasks(result);
      setTaskError("");
    } catch (error) {
      setTaskError(error.message);
    } finally {
      setLoadingTasks(false);
    }
  }, []);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  const addTask = async (title, priority) => {
    try {
      const task = await apiRequest("/tasks", { method: "POST", body: JSON.stringify({ title, priority }) });
      setTasks((current) => [task, ...current]);
    } catch (error) { setTaskError(error.message); }
  };

  const toggleTask = async (task) => {
    try {
      const updated = await apiRequest(`/tasks/${task.id}`, { method: "PATCH", body: JSON.stringify({ completed: !task.completed }) });
      setTasks((current) => current.map((item) => item.id === updated.id ? updated : item));
    } catch (error) { setTaskError(error.message); }
  };

  const deleteTask = async (id) => {
    try {
      await apiRequest(`/tasks/${id}`, { method: "DELETE" });
      setTasks((current) => current.filter((item) => item.id !== id));
    } catch (error) { setTaskError(error.message); }
  };

  const props = { tasks, addTask, toggleTask, deleteTask };
  return (
    <div className="app">
      <div className="blob b1" /><div className="blob b2" />
      <Navbar user={user} onLogout={onLogout} />
      <main className="container">
        {taskError && <p className="task-error" role="alert">{taskError}</p>}
        {loadingTasks ? <div className="loading-state">Loading your tasks…</div> : (
          <Routes>
            <Route path="/" element={<Home {...props} user={user} />} />
            <Route path="/tasks" element={<Tasks {...props} />} />
            <Route path="/completed" element={<Completed {...props} />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const navigate = useNavigate();

  const logout = useCallback(() => {
    localStorage.removeItem("taskflow_token");
    localStorage.removeItem("taskflow_user");
    setUser(null);
    navigate("/login", { replace: true });
  }, [navigate]);

  useEffect(() => {
    const handleUnauthorized = () => { setUser(null); navigate("/login", { replace: true }); };
    window.addEventListener("taskflow:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("taskflow:unauthorized", handleUnauthorized);
  }, [navigate]);

  useEffect(() => {
    const token = getToken();
    if (!token) { setCheckingSession(false); return; }
    apiRequest("/auth/me")
      .then((result) => setUser(result.user))
      .catch(() => { localStorage.removeItem("taskflow_token"); localStorage.removeItem("taskflow_user"); setUser(null); })
      .finally(() => setCheckingSession(false));
  }, []);

  if (checkingSession) return <div className="session-loading">TaskFlow</div>;

  return user ? <ProtectedApp user={user} onLogout={logout} /> : (
    <Routes>
      <Route path="/signup" element={<AuthPage mode="signup" onLogin={setUser} />} />
      <Route path="*" element={<AuthPage mode="login" onLogin={setUser} />} />
    </Routes>
  );
}
