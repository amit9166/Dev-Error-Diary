import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getErrorEntries } from "../api.js";

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function ErrorListPage() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [tag, setTag] = useState("");
  const [query, setQuery] = useState({ search: "", tag: "" });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const nextQuery = { search: search.trim(), tag: tag.trim() };
      setQuery((current) =>
        current.search === nextQuery.search && current.tag === nextQuery.tag
          ? current
          : nextQuery,
      );
    }, 250);

    return () => {
      window.clearTimeout(timer);
    };
  }, [search, tag]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    getErrorEntries(query)
      .then((result) => {
        if (!Array.isArray(result)) {
          throw new Error("The API returned an unexpected entries response.");
        }
        if (active) setEntries(result);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.isNetworkError ? "Unable to reach the API" : requestError.message);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [query]);

  const hasFilters = Boolean(search.trim() || tag.trim());

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Your knowledge base</p>
          <h1>Error entries</h1>
          <p className="page-subtitle">A record of what went wrong and how you solved it.</p>
        </div>
        {!loading && !error && entries.length > 0 && (
          <span className="entry-count">
            {entries.length} {entries.length === 1 ? "entry" : "entries"}
          </span>
        )}
      </div>

      <section className="filter-bar" aria-label="Filter entries">
        <label className="filter-field" htmlFor="entry-search">
          <span>Search entries</span>
          <input
            id="entry-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Title or error message"
          />
        </label>
        <label className="filter-field" htmlFor="entry-tag">
          <span>Filter by tag</span>
          <input
            id="entry-tag"
            type="text"
            value={tag}
            onChange={(event) => setTag(event.target.value)}
            placeholder="e.g. database"
          />
        </label>
        {hasFilters && (
          <button
            className="clear-filters"
            type="button"
            onClick={() => {
              setSearch("");
              setTag("");
            }}
          >
            Clear filters
          </button>
        )}
      </section>

      {loading ? (
        <div className="loading-state" role="status">
          <span className="spinner" aria-hidden="true" />
          Loading your entries...
        </div>
      ) : error ? (
        <section className="state-card error-state" role="alert">
          <p className="eyebrow">Couldn't load entries</p>
          <h1>{error}</h1>
          <p>
            {error === "Unable to reach the API"
              ? "Check that the server is running, then try again."
              : "Please try again in a moment."}
          </p>
          <button
            className="button button-secondary"
            type="button"
            onClick={() => setQuery({ search: search.trim(), tag: tag.trim() })}
          >
            Try again
          </button>
        </section>
      ) : entries.length === 0 && !hasFilters ? (
        <section className="state-card">
          <p className="eyebrow">A fresh start</p>
          <h1>No entries yet</h1>
          <p>Save the first error you solve so the fix is easy to find next time.</p>
          <Link className="button button-primary" to="/errors/new">
            <span aria-hidden="true">+</span> Add your first entry
          </Link>
        </section>
      ) : entries.length === 0 ? (
        <section className="state-card">
          <p className="eyebrow">No matches</p>
          <h1>No results found</h1>
          <p>Try a different search or tag, or clear the filters to see every entry.</p>
          <button
            className="button button-secondary"
            type="button"
            onClick={() => {
              setSearch("");
              setTag("");
            }}
          >
            Clear filters
          </button>
        </section>
      ) : (
        <section className="entry-list" aria-label="Error entries">
          {entries.map((entry) => (
            <Link className="entry-card" key={entry._id} to={`/errors/${entry._id}`}>
              <div className="entry-card-top">
                <h2>{entry.title}</h2>
                <time className="entry-date" dateTime={entry.createdAt}>
                  {formatDate(entry.createdAt)}
                </time>
              </div>
              <p className="entry-error">{entry.errorMessage}</p>
              {Array.isArray(entry.tags) && entry.tags.length > 0 && (
                <div className="tag-list" aria-label="Tags">
                  {entry.tags.map((tag, index) => (
                    <span className="tag" key={`${tag}-${index}`}>
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </Link>
          ))}
        </section>
      )}
    </>
  );
}

export default ErrorListPage;
