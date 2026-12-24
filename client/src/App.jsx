import { Link, NavLink, Outlet, Route, Routes } from "react-router-dom";
import AddErrorPage from "./pages/AddErrorPage.jsx";
import ErrorDetailPage from "./pages/ErrorDetailPage.jsx";
import ErrorListPage from "./pages/ErrorListPage.jsx";

function Layout() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <Link className="brand" to="/" aria-label="Dev Error Diary home">
          <span className="brand-mark" aria-hidden="true">&lt;/&gt;</span>
          <span>Dev Error Diary</span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/" end>
            Entries
          </NavLink>
          <NavLink className="nav-add" to="/errors/new">
            <span aria-hidden="true">+</span> New entry
          </NavLink>
        </nav>
      </header>
      <main className="main-content">
        <Outlet />
      </main>
      <footer className="site-footer">Keep the fix. Remember the lesson.</footer>
    </div>
  );
}

function NotFoundPage() {
  return (
    <section className="state-card">
      <p className="eyebrow">Page not found</p>
      <h1>This page doesn't exist.</h1>
      <Link className="button button-primary" to="/">
        Back to entries
      </Link>
    </section>
  );
}

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<ErrorListPage />} />
        <Route path="errors/new" element={<AddErrorPage />} />
        <Route path="errors/:id/edit" element={<AddErrorPage />} />
        <Route path="errors/:id" element={<ErrorDetailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
