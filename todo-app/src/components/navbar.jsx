import SearchBar from "./SearchBar";

function Navbar({ onSearch }) {
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <nav className="navbar">
      <div className="navbar__left">
        <div className="navbar__logo">✓</div>
        <h1 className="navbar__title">
          <span>Todo</span> List
        </h1>
      </div>

      <div className="navbar__center">
        <SearchBar onSearch={onSearch} />
      </div>

      <div className="navbar__right">
        <span className="navbar__date">{today}</span>
      </div>
    </nav>
  );
}

export default Navbar;
