import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createErrorEntry } from "../api.js";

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
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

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
    if (!validate()) return;

    setSaving(true);
    setSubmitError("");
    try {
      const created = await createErrorEntry({
        title: form.title.trim(),
        errorMessage: form.errorMessage.trim(),
        cause: form.cause.trim(),
        solution: form.solution.trim(),
        tags: form.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
      });
      navigate(`/errors/${created._id}`);
    } catch (requestError) {
      setSubmitError(
        requestError.isNetworkError ? "Unable to reach the API" : requestError.message,
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Link className="back-link" to="/">
        <span aria-hidden="true">←</span> All entries
      </Link>
      <section className="form-card">
        <div className="form-heading">
          <p className="eyebrow">Capture what you learned</p>
          <h1>New error entry</h1>
          <p className="page-subtitle">The details you save now can save time next time.</p>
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
                "Save entry"
              )}
            </button>
            <Link className="button button-secondary" to="/">
              Cancel
            </Link>
          </div>
        </form>
      </section>
    </>
  );
}

export default AddErrorPage;
