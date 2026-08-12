import { useState } from "react";

const MAX_TITLE = 50;

function TaskForm({ onAddTask }) {
  const [title, setTitle] = useState("");

  const trimmed = title.trim();
  const isValid = trimmed.length > 0 && trimmed.length <= MAX_TITLE;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isValid) return;
    onAddTask(trimmed);
    setTitle("");
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <div className="task-form__input-wrapper">
        <input
          type="text"
          className="task-form__input"
          placeholder="What needs to be done?"
          value={title}
          maxLength={MAX_TITLE}
          onChange={(e) => setTitle(e.target.value)}
        />
        <span className="task-form__counter">
          {title.length}/{MAX_TITLE}
        </span>
      </div>
      <button type="submit" className="task-form__button" disabled={!isValid}>
        +
      </button>
    </form>
  );
}

export default TaskForm;
