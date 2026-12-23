import { useEffect, useState } from "react";

function App() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchHealth() {
      try {
        const response = await fetch("/api/health");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || `Health check failed (${response.status})`);
        }

        setHealth(data);
      } catch (requestError) {
        setError(requestError.message || "Unable to reach the API");
      }
    }

    fetchHealth();
  }, []);

  return (
    <main className="page">
      <section className="health-card" aria-labelledby="page-title">
        <p className="eyebrow">Developer toolkit</p>
        <h1 id="page-title">Dev Error Diary</h1>
        <p className="intro">A home for the errors you solve and what you learn from them.</p>

        <div className="status-panel" aria-live="polite">
          <h2>Service health</h2>
          {error ? (
            <p className="message error">{error}</p>
          ) : health ? (
            <dl className="status-list">
              <div>
                <dt>API</dt>
                <dd>{health.api}</dd>
              </div>
              <div>
                <dt>Database</dt>
                <dd>{health.database}</dd>
              </div>
            </dl>
          ) : (
            <p className="message">Checking API and database...</p>
          )}
        </div>
      </section>
    </main>
  );
}

export default App;
