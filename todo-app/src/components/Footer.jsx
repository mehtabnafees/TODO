function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <p>&copy; {year} <strong>Todo List</strong>. All rights reserved.</p>
    </footer>
  );
}

export default Footer;
