const FILTERS = ["all", "active", "completed"];

function Filter({ currentFilter, onFilterChange }) {
  return (
    <div className="filter-group">
      {FILTERS.map((f) => (
        <button
          key={f}
          className={`filter-btn ${currentFilter === f ? "filter-btn--active" : ""}`}
          onClick={() => onFilterChange(f)}
        >
          {f.charAt(0).toUpperCase() + f.slice(1)}
        </button>
      ))}
    </div>
  );
}

export default Filter;
