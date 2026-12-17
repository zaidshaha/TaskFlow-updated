import TaskForm from "../components/TaskForm";
import TaskList from "../components/TaskList";

export default function Home({ tasks, addTask, toggleTask, deleteTask }) {
  const done = tasks.filter((t) => t.completed).length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  return (
    <>
      <section className="hero">
        <h1>Plan your day, <span>effortlessly.</span></h1>
        <p>Capture tasks, set priorities and watch your progress grow.</p>
      </section>
      <div className="stats">
        <div className="glass stat"><b>{tasks.length}</b><span>Total</span></div>
        <div className="glass stat"><b>{tasks.length - done}</b><span>Pending</span></div>
        <div className="glass stat"><b>{done}</b><span>Done</span></div>
      </div>
      <div className="progress glass"><div style={{ width: pct + "%" }} /><em>{pct}% complete</em></div>
      <TaskForm addTask={addTask} />
      <h2>Recent tasks</h2>
      <TaskList tasks={tasks.slice(0, 5)} toggleTask={toggleTask} deleteTask={deleteTask} />
    </>
  );
}
