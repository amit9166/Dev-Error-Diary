import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { createErrorEntry, getErrorEntry, updateErrorEntry } from "../api.js";

const initialForm = {
  title: "",
  errorMessage: "",
  cause: "",
  solution: "",
  tags: "",
};

const fields = [
  { name: "title", label: "Title", placeholder: "e.g. MongoDB connection timeout", rows: 1 },
  { name: "errorMessage", label: "Error message", placeholder: "Paste the error or describe what you saw", rows: 4 },
  { name: "cause", label: "Cause", placeholder: "What caused the issue?", rows: 4 },
  { name: "solution", label: "Solution", placeholder: "How did you fix it?", rows: 4 },
];

function AddErrorPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const editing = Boolean(id);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);
  const [loadingEntry, setLoadingEntry] = useState(editing);
  const [loadError, setLoadError] = useState("");
  const submitLock = useRef(false);

  useEffect(() => {
    setForm(initialForm);
    setErrors({});
    setSubmitError("");
    setLoadError("");
    setLoadingEntry(editing);

    if (!editing) return undefined;
    let active = true;

    getErrorEntry(id)
      .then((entry) => {
        if (!active) return;
        setForm({
          title: entry.title || "",
          errorMessage: entry.errorMessage || "",
          cause: entry.cause || "",
          solution: entry.solution || "",
          tags: Array.isArray(entry.tags) ? entry.tags.join(", ") : "",
        });
      })
      .catch((requestError) => {
        if (active) {
          setLoadError(
            requestError.isNetworkError ? "Unable to reach the API" : requestError.message,
          );
        }
      })
      .finally(() => {
        if (active) setLoadingEntry(false);
      });

    return () => {
      active = false;
    };
  }, [editing, id]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setSubmitError("");
  }

  function validate() {
    const nextErrors = {};
    for (const field of ["title", "errorMessage", "cause", "solution"]) {
      if (!form[field].trim()) {
        nextErrors[field] = "This field is required.";
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitLock.current || !validate()) return;

    submitLock.current = true;
    setSaving(true);
    setSubmitError("");
    try {
      const payload = {
        title: form.title.trim(),
        errorMessage: form.errorMessage.trim(),
        cause: form.cause.trim(),
        solution: form.solution.trim(),
        tags: form.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
      };
      const saved = editing
        ? await updateErrorEntry(id, payload)
        : await createErrorEntry(payload);
      navigate(`/errors/${saved._id}`);
    } catch (requestError) {
      setSubmitError(
        requestError.isNetworkError ? "Unable to reach the API" : requestError.message,
      );
    } finally {
      submitLock.current = false;
      setSaving(false);
    }
  }

  if (loadingEntry) {
    return (
      <div className="loading-state" role="status">
        <span className="spinner" aria-hidden="true" />
        Loading entry...
      </div>
    );
  }

  if (loadError) {
    return (
      <>
        <Link className="back-link" to={id ? `/errors/${id}` : "/"}>
          <span aria-hidden="true">←</span> {id ? "Back to entry" : "All entries"}
        </Link>
        <section className="state-card error-state" role="alert">
          <p className="eyebrow">Couldn't load entry</p>
          <h1>{loadError}</h1>
          <p>
            {loadError === "Unable to reach the API"
              ? "Check that the server is running, then try again."
              : "The entry could not be opened for editing."}
          </p>
        </section>
      </>
    );
  }

  return (
    <>
      <Link className="back-link" to={editing ? `/errors/${id}` : "/"}>
        <span aria-hidden="true">←</span> {editing ? "Back to entry" : "All entries"}
      </Link>
      <section className="form-card">
        <div className="form-heading">
          <p className="eyebrow">{editing ? "Update your notes" : "Capture what you learned"}</p>
          <h1>{editing ? "Edit error entry" : "New error entry"}</h1>
          <p className="page-subtitle">
            {editing ? "Keep the cause and solution up to date." : "The details you save now can save time next time."}
          </p>
        </div>

        <form className="entry-form" onSubmit={handleSubmit} noValidate>
          {fields.map((field) => (
            <div className="form-field" key={field.name}>
              <label htmlFor={field.name}>
                {field.label} <span className="required-mark" aria-hidden="true">*</span>
              </label>
              {field.rows === 1 ? (
                <input
                  id={field.name}
                  name={field.name}
                  value={form[field.name]}
                  onChange={updateField}
                  placeholder={field.placeholder}
                  aria-invalid={Boolean(errors[field.name])}
                  aria-describedby={errors[field.name] ? `${field.name}-error` : undefined}
                />
              ) : (
                <textarea
                  id={field.name}
                  name={field.name}
                  rows={field.rows}
                  value={form[field.name]}
                  onChange={updateField}
                  placeholder={field.placeholder}
                  aria-invalid={Boolean(errors[field.name])}
                  aria-describedby={errors[field.name] ? `${field.name}-error` : undefined}
                />
              )}
              {errors[field.name] && (
                <p className="field-error" id={`${field.name}-error`}>
                  {errors[field.name]}
                </p>
              )}
            </div>
          ))}

          <div className="form-field">
            <label htmlFor="tags">Tags</label>
            <input
              id="tags"
              name="tags"
              value={form.tags}
              onChange={updateField}
              placeholder="javascript, database, deployment"
            />
            <p className="field-hint">Separate tags with commas. This field is optional.</p>
          </div>

          {submitError && (
            <p className="form-error" role="alert">
              {submitError}
            </p>
          )}

          <div className="form-actions">
            <button className="button button-primary" type="submit" disabled={saving}>
              {saving ? (
                <>
                  <span className="spinner" aria-hidden="true" /> Saving...
                </>
              ) : (
                editing ? "Save changes" : "Save entry"
              )}
            </button>
            <Link className="button button-secondary" to={editing ? `/errors/${id}` : "/"}>
              Cancel
            </Link>
          </div>
        </form>
      </section>
    </>
  );
}

export default AddErrorPage;
