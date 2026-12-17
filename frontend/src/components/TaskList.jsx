export default function TaskList({ tasks, toggleTask, deleteTask, empty = "Nothing here yet 🎉" }) {
  if (!tasks.length) return <p className="empty">{empty}</p>;
  return (
    <ul className="task-list">
      {tasks.map((t) => (
        <li key={t.id} className={`task glass ${t.completed ? "done" : ""}`}>
          <button className={`check ${t.completed ? "on" : ""}`} onClick={() => toggleTask(t)} aria-label="toggle">
            {t.completed ? "✓" : ""}
          </button>
          <div className="info">
            <span className="title">{t.title}</span>
            <small>{new Date(t.createdAt).toLocaleDateString()}</small>
          </div>
          <span className={`badge ${t.priority}`}>{t.priority}</span>
          <button className="del" onClick={() => deleteTask(t.id)} aria-label="delete">✕</button>
        </li>
      ))}
    </ul>
  );
}
