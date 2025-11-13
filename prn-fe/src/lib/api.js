// src/lib/api.js
// Đọc base từ ENV, fallback về localhost khi dev.
const BASE_URL = (import.meta.env.VITE_API_BASE || 'https://ecommerce-ftccbsg7ecdwb2h7.southeastasia-01.azurewebsites.net').replace(/\/$/, '');

function mapPostFromApi(raw = {}) {
  return {
    id: raw.id ?? raw.Id ?? '',
    name: raw.name ?? raw.Name ?? '',
    description: raw.description ?? raw.Description ?? '',
    image: raw.image ?? raw.Image ?? null,
    createdAt: raw.createdAt ?? raw.CreatedAt ?? null,
    updatedAt: raw.updatedAt ?? raw.UpdatedAt ?? null,
  };
}

function mapToPostPayload({ name, description, image }) {
  const payload = {
    Name: name?.trim() ?? '',
    Description: description?.trim() ?? '',
  };

  if (image && image.trim()) {
    payload.Image = image.trim();
  } else {
    payload.Image = null;
  }

  return payload;
}

async function http(path, { method = 'GET', data } = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: data ? JSON.stringify(data) : undefined,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || `HTTP ${res.status}`);
  }

  // Tránh lỗi khi body rỗng (vd: DELETE 204)
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

export const api = {
  async listPosts() {
    const data = await http('/api/posts');
    return Array.isArray(data) ? data.map(mapPostFromApi) : [];
  },
  async getPost(id) {
    const data = await http(`/api/posts/${id}`);
    return mapPostFromApi(data);
  },
  async createPost(payload) {
    const data = await http('/api/posts', { method: 'POST', data: mapToPostPayload(payload) });
    return data ? mapPostFromApi(data) : null;
  },
  async updatePost(id, payload) {
    const data = await http(`/api/posts/${id}`, { method: 'PUT', data: mapToPostPayload(payload) });
    return data ? mapPostFromApi(data) : null;
  },
  deletePost: (id) => http(`/api/posts/${id}`, { method: 'DELETE' }),
};
