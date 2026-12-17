import TaskForm from "../components/TaskForm";
import TaskList from "../components/TaskList";

export default function Tasks({ tasks, addTask, toggleTask, deleteTask }) {
  return (
    <>
      <h2>Your tasks</h2>
      <TaskForm addTask={addTask} />
      <TaskList tasks={tasks.filter((t) => !t.completed)} toggleTask={toggleTask} deleteTask={deleteTask} empty="All caught up! 🎉" />
    </>
  );
}
