export async function api(url, { method = 'GET', body, signal } = {}) {
  const response = await fetch(url, {
    method,
    credentials: 'same-origin',
    cache: 'no-store',
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal
  });
  let data;
  try {
    data = await response.json();
  }
catch {
    throw new Error('Unexpected server response.');
  }
  if (!response.ok) {
    const fields = data?.error?.fieldErrors;
    const first = fields && Object.values(fields).flat()[0];
    const error = new Error(first || data?.error?.message || 'Request failed.');
    error.fieldErrors = fields || {};
    error.code = data?.error?.code;
    error.status = response.status;
    throw error;
  }
  return data;
}
