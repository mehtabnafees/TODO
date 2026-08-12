function Pagination({ page, totalPages, onPrev, onNext, disabled }) {
  return (
    <div className="pagination">
      <button
        className="btn btn--secondary"
        onClick={onPrev}
        disabled={page <= 1 || disabled}
      >
        Previous
      </button>
      <span className="pagination__indicator">
        Page {page} of {totalPages}
      </span>
      <button
        className="btn btn--secondary"
        onClick={onNext}
        disabled={page >= totalPages || disabled}
      >
        Next 
      </button>
    </div>
  );
}

export default Pagination;
