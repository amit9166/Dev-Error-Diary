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

export function getErrorEntries() {
  return request("/api/errors");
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
