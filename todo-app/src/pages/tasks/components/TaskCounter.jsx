function TaskCounter({ total, completed, remaining }) {
  return (
    <div className="task-counter">
      <span className="task-counter__dot" />
      <span>
        <strong>{remaining}</strong> task{remaining !== 1 ? "s" : ""} remaining
      </span>
      <span style={{ color: "var(--text-muted)" }}>·</span>
      <span>
        <strong>{total}</strong> total
      </span>
      <span style={{ color: "var(--text-muted)" }}>·</span>
      <span>
        <strong>{completed}</strong> done
      </span>
    </div>
  );
}

export default TaskCounter;
