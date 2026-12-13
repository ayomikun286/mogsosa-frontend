
const Button = ({
  children,
  onClick,
  type = "button",
  variant = "primary",
  disabled = false,
  className = "",
}) => {
  const baseStyles =
    "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md font-medium text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed";

  const variants = {
    primary:"bg-heritage-800 text-white hover: hover:bg-heritage-800/90",

    white:"bg-white text-black hover:bg-white/90",

    ordinary:
      "bg-black text-white hover:bg-gray-500/50",
    secondary:
      "bg-[#C9A227] text-white hover:bg-[#ad891c]",
    outline:
      "border border-[#123B6D] text-[#123B6D] hover:bg-[#123B6D] hover:text-white",
    danger:
      "bg-red-600 text-white hover:bg-red-700",
    ghost:
      "text-[#123B6D] hover:bg-gray-100",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variants[variant] || variants.ordinary} ${className}`}
    >
      {children}
    </button>
  );
};

export default Button;
