import TaskItem from "./TaskItem";
import EmptyState from "../../../components/EmptyState";

function TaskList({ tasks, onToggle, onUpdate, onDelete }) {
  if (!tasks || tasks.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="task-grid">
      {tasks.map((task, index) => (
        <TaskItem
          key={task.id}
          task={task}
          index={index}
          onToggle={onToggle}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

export default TaskList;
