function EmptyState({ message = "No tasks yet. Create one above!" }) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon">📋</div>
      <h3 className="empty-state__title">No tasks found</h3>
      <p className="empty-state__text">{message}</p>
    </div>
  );
}

export default EmptyState;
