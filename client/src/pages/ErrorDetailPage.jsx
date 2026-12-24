import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getErrorEntry } from "../api.js";

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });
}

function ErrorDetailPage() {
  const { id } = useParams();
  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    getErrorEntry(id)
      .then((result) => {
        if (active) setEntry(result);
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
  }, [id]);

  if (loading) {
    return (
      <div className="loading-state" role="status">
        <span className="spinner" aria-hidden="true" />
        Loading entry...
      </div>
    );
  }

  if (error) {
    const notFound = error === "Error entry not found";
    return (
      <>
        <Link className="back-link" to="/">
          <span aria-hidden="true">←</span> All entries
        </Link>
        <section className={`state-card${notFound ? "" : " error-state"}`} role={notFound ? "status" : "alert"}>
          <p className="eyebrow">{notFound ? "Not found" : "Couldn't load entry"}</p>
          <h1>{notFound ? "This entry is unavailable." : error}</h1>
          <p>
            {error === "Unable to reach the API"
              ? "Check that the server is running, then try again."
              : notFound
                ? "It may have been removed or the link may be incorrect."
                : "Please try again in a moment."}
          </p>
          <Link className="button button-secondary" to="/">
            Back to entries
          </Link>
        </section>
      </>
    );
  }

  return (
    <>
      <Link className="back-link" to="/">
        <span aria-hidden="true">←</span> All entries
      </Link>
      <article className="detail-card">
        <header className="detail-title-row">
          <div>
            <p className="eyebrow">Error entry</p>
            <h1>{entry.title}</h1>
          </div>
          <time className="detail-date" dateTime={entry.createdAt}>
            {formatDate(entry.createdAt)}
          </time>
        </header>

        <section className="detail-section">
          <h2>Error message</h2>
          <p>{entry.errorMessage}</p>
        </section>
        <section className="detail-section">
          <h2>Cause</h2>
          <p>{entry.cause}</p>
        </section>
        <section className="detail-section">
          <h2>Solution</h2>
          <p>{entry.solution}</p>
        </section>
        {Array.isArray(entry.tags) && entry.tags.length > 0 && (
          <section className="detail-section">
            <h2>Tags</h2>
            <div className="tag-list">
              {entry.tags.map((tag, index) => (
                <span className="tag" key={`${tag}-${index}`}>
                  {tag}
                </span>
              ))}
            </div>
          </section>
        )}
      </article>
    </>
  );
}

export default ErrorDetailPage;
