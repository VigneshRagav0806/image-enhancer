/**
 * API helpers — thin wrappers around fetch so components stay clean.
 */

const BASE = '';  // Vite proxy forwards /upload and /apply-filter to Flask

/**
 * Upload an image file.
 * @param {File} file
 * @returns {Promise<Object>} metadata + image_b64
 */
export async function uploadImage(file) {
  const form = new FormData();
  form.append('image', file);

  const res = await fetch(`${BASE}/upload`, { method: 'POST', body: form });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Upload failed');
  return data;
}

/**
 * Apply a filter to an image file.
 * @param {File} file
 * @param {string} filterName  snake_case filter identifier
 * @returns {Promise<Object>} processed_b64, metrics, insights, logs
 */
export async function applyFilter(file, filterName) {
  const form = new FormData();
  form.append('image', file);
  form.append('filter_name', filterName);

  const res = await fetch(`${BASE}/apply-filter`, { method: 'POST', body: form });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Filter failed');
  return data;
}
