const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// ====================== CORE REQUEST ======================
async function request(
  path,
  fallbackMessage = "Something went wrong",
  options = {},
) {
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      credentials: "include",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new Error("Server se connect nahi ho paya. Backend chal raha hai?");
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const error = new Error(body.message || fallbackMessage);
    error.response = { data: body, status: res.status };
    throw error;
  }

  if (res.status === 204) return null;
  return res.json();
}

// ====================== api OBJECT (ProductDetails ke liye zaroori) ======================
export const api = {
  get: async (path, config = {}) => {
    let url = path;
    if (config.params) {
      const query = new URLSearchParams(config.params).toString();
      url += (path.includes("?") ? "&" : "?") + query;
    }
    const data = await request(url, "Request failed", {
      method: "GET",
      signal: config.signal,
    });
    return { data };
  },

  post: async (path, body = {}, config = {}) => {
    const data = await request(path, "Request failed", {
      method: "POST",
      body: JSON.stringify(body),
      signal: config.signal,
    });
    return { data };
  },

  put: async (path, body = {}, config = {}) => {
    const data = await request(path, "Request failed", {
      method: "PUT",
      body: JSON.stringify(body),
      signal: config.signal,
    });
    return { data };
  },

  delete: async (path, config = {}) => {
    const data = await request(path, "Request failed", {
      method: "DELETE",
      signal: config.signal,
    });
    return { data };
  },
};

// ====================== HELPER FUNCTIONS ======================

export async function getProducts({
  limit = 100,
  skip = 0,
  category,
  sort,
} = {}) {
  const page = Math.floor(skip / limit) + 1;
  const params = new URLSearchParams({ limit, page });
  if (category) params.set("category", category);
  if (sort) params.set("sort", sort);

  return request(`/products?${params}`, "Products load nahi ho sake.");
}

export async function getProduct(id) {
  const data = await request(`/products/${id}`, "Product nahi mila.");
  return data.product;
}
export const getProductById = getProduct;

export async function getProductWithRelated(id) {
  const data = await request(`/products/${id}`, "Product nahi mila.");
  return { product: data.product, related: data.related || [] };
}

export async function getCategories() {
  return request("/products/categories", "Categories load nahi ho sake.");
}

export async function searchProducts(query) {
  return request(
    `/products/search?q=${encodeURIComponent(query)}`,
    "Search failed.",
  );
}

export async function getProductsByCategory(slug, { limit = 50 } = {}) {
  return request(
    `/products/category/${encodeURIComponent(slug)}?limit=${limit}`,
    "Products load nahi ho sake.",
  );
}

// ---------- Auth / Password Reset ----------
export async function requestPasswordReset(email) {
  return request("/auth/forgot-password", "Could not send OTP", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function verifyPasswordOtp(email, otp) {
  return request("/auth/verify-otp", "Invalid OTP. Try again.", {
    method: "POST",
    body: JSON.stringify({ email, otp }),
  });
}

export async function resetPassword(email, resetToken, newPassword) {
  return request("/auth/reset-password", "Could not reset password", {
    method: "POST",
    body: JSON.stringify({ email, resetToken, newPassword }),
  });
}

export default api;
