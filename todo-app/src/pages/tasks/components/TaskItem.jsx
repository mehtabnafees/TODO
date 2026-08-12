import { useState } from "react";

const CARD_COLORS = 5;
const MAX_TITLE = 50;

function TaskItem({ task, onToggle, onUpdate, onDelete, index = 0 }) {
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(task.title);

  const handleSave = () => {
    const trimmed = editValue.trim();
    if (!trimmed || trimmed.length > MAX_TITLE) return;
    onUpdate(task.id, { title: trimmed });
    setEditing(false);
  };

  const handleCancel = () => {
    setEditValue(task.title);
    setEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSave();
    if (e.key === "Escape") handleCancel();
  };

  const createdDate = task.createdAt
    ? new Date(task.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
    : "";

  const colorClass = `task-card--color-${index % CARD_COLORS}`;

  return (
    <div
      className={`task-card ${task.completed ? "task-card--completed" : ""} ${colorClass}`}
      style={{ animationDelay: `${(index % 10) * 0.05}s` }}
    >
      <input
        type="checkbox"
        className="task-card__checkbox"
        checked={task.completed}
        onChange={() => onToggle(task.id)}
      />

      <div className="task-card__body">
        {editing ? (
          <input
            type="text"
            className="task-card__edit-input"
            value={editValue}
            maxLength={MAX_TITLE}
            onChange={(e) => setEditValue(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
          />
        ) : (
          <div className="task-card__title">{task.title}</div>
        )}

        <div className="task-card__meta">
          <span
            className={`task-card__badge ${task.completed ? "task-card__badge--completed" : "task-card__badge--active"}`}
          >
            {task.completed ? "✓ Done" : "○ Active"}
          </span>
          {createdDate && <span className="task-card__date">{createdDate}</span>}
        </div>
      </div>

      <div className="task-card__actions">
        {editing ? (
          <>
            <button className="btn btn--save" onClick={handleSave}>
              Save
            </button>
            <button className="btn btn--cancel" onClick={handleCancel}>
              Cancel
            </button>
          </>
        ) : (
          <>
            <button className="btn btn--edit" onClick={() => setEditing(true)}>
              Edit
            </button>
            <button className="btn btn--delete" onClick={() => onDelete(task)}>
              Delete
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default TaskItem;
