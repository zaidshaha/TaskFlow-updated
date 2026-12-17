import TaskList from "../components/TaskList";

export default function Completed({ tasks, toggleTask, deleteTask }) {
  return (
    <>
      <h2>Completed</h2>
      <TaskList tasks={tasks.filter((t) => t.completed)} toggleTask={toggleTask} deleteTask={deleteTask} empty="No completed tasks yet." />
    </>
  );
}
