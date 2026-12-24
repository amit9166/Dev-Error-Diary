const API_UNAVAILABLE = "Unable to reach the API";

async function request(path, options) {
  let response;
  try {
    response = await fetch(path, options);
  } catch {
    const error = new Error(API_UNAVAILABLE);
    error.isNetworkError = true;
    throw error;
  }

  let data;
  try {
    data = await response.json();
  } catch {
    if (!response.ok) {
      throw new Error(`Request failed (${response.status})`);
    }

    throw new Error("The API returned an unreadable response.");
  }

  if (!response.ok) {
    const error = new Error(data.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return data;
}

export function getErrorEntries({ search = "", tag = "" } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.set("search", search.trim());
  if (tag.trim()) params.set("tag", tag.trim());
  const query = params.toString();
  return request(`/api/errors${query ? `?${query}` : ""}`);
}

export function getErrorEntry(id) {
  return request(`/api/errors/${encodeURIComponent(id)}`);
}

export function createErrorEntry(entry) {
  return request("/api/errors", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(entry),
  });
}

export function updateErrorEntry(id, entry) {
  return request(`/api/errors/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(entry),
  });
}

export function deleteErrorEntry(id) {
  return request(`/api/errors/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export function incrementSeenCount(id) {
  return request(`/api/errors/${encodeURIComponent(id)}/seen`, {
    method: "PATCH",
  });
}
