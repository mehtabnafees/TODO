import { useState, useEffect, useRef } from "react";

function SearchBar({ onSearch, placeholder = "Search tasks..." }) {
  const [local, setLocal] = useState("");
  const timer = useRef(null);

  const handleChange = (e) => {
    const val = e.target.value;
    setLocal(val);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onSearch(val), 400);
  };

  useEffect(() => {
    return () => clearTimeout(timer.current);
  }, []);

  return (
    <div className="search-bar">
      <span className="search-bar__icon">🔍</span>
      <input
        type="text"
        className="search-bar__input"
        placeholder={placeholder}
        maxLength={50}
        value={local}
        onChange={handleChange}
      />
    </div>
  );
}

export default SearchBar;
