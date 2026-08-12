function Input({ error, className = "", ...rest }) {
  return (
    <div className="input-wrapper">
      <input
        className={`task-form__input ${error ? "input--error" : ""} ${className}`}
        {...rest}
      />
      {error && <span className="input__error-text">{error}</span>}
    </div>
  );
}

export default Input;
