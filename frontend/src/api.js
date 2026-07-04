const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export async function fetchUrls() {
  const res = await fetch(`${API_BASE}/urls`);
  if (!res.ok) throw new Error('failed to fetch urls');
  return res.json();
}

export async function addUrl(url, name) {
  const res = await fetch(`${API_BASE}/urls`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, name }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || 'failed to add url');
  }
  return res.json();
}

export async function deleteUrl(id) {
  const res = await fetch(`${API_BASE}/urls/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('failed to delete');
  return res.json();
}

export async function fetchChecks(urlId) {
  const res = await fetch(`${API_BASE}/urls/${urlId}/checks`);
  if (!res.ok) throw new Error('failed to fetch checks');
  return res.json();
}
