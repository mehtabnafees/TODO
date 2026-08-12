const VARIANTS = {
  primary: "btn--primary",
  secondary: "btn--secondary",
  danger: "btn--delete",
  success: "btn--save",
};

function Button({ children, variant = "primary", disabled, onClick, type = "button", className = "" }) {
  const variantClass = VARIANTS[variant] || VARIANTS.primary;

  return (
    <button
      type={type}
      className={`btn ${variantClass} ${className}`}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export default Button;
