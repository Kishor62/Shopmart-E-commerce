const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Common API request handler
const apiRequest = async (endpoint, options = {}) => {
  let response;
  try {
    response = await fetch(`${BASE_URL}${endpoint}`, {
      credentials: "include",
      ...options,
      headers: {
        Accept: "application/json",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new Error("Server se connect nahi ho paya. Backend chal raha hai?");
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const error = new Error(
      body.message || `API Error: ${response.status} ${response.statusText}`
    );
    error.response = { data: body, status: response.status };
    throw error;
  }

  if (response.status === 204) return null;
  return response.json();
};

// ====================== api object (ProductDetails ke liye zaroori) ======================
export const api = {
  get: async (path, config = {}) => {
    let url = path;
    if (config.params) {
      const query = new URLSearchParams(config.params).toString();
      url += (path.includes("?") ? "&" : "?") + query;
    }
    const data = await apiRequest(url, { signal: config.signal });
    return { data };
  },

  post: async (path, body = {}, config = {}) => {
    const data = await apiRequest(path, {
      method: "POST",
      body: JSON.stringify(body),
      signal: config.signal,
    });
    return { data };
  },

  put: async (path, body = {}, config = {}) => {
    const data = await apiRequest(path, {
      method: "PUT",
      body: JSON.stringify(body),
      signal: config.signal,
    });
    return { data };
  },

  delete: async (path, config = {}) => {
    const data = await apiRequest(path, {
      method: "DELETE",
      signal: config.signal,
    });
    return { data };
  },
};

// Backend product -> purane (FakeStore jaisa) shape
const normalize = (p) => ({
  ...p,
  mrp: p.price,
  price: p.finalPrice ?? p.price,
  image: p.thumbnail,
  rating: { rate: p.rating ?? 0, count: p.ratingCount ?? 0 },
});

// Get all products
export const getAllProducts = async (signal) => {
  const limit = 100;
  const first = await apiRequest(`/products?limit=${limit}&page=1`, { signal });
  let products = first.products || [];

  for (let page = 2; page <= (first.pages || 1); page++) {
    const next = await apiRequest(`/products?limit=${limit}&page=${page}`, {
      signal,
    });
    products = products.concat(next.products || []);
  }
  return products.map(normalize);
};

// Get single product by ID
export const getProductById = async (id, signal) => {
  if (!id) throw new Error("Product ID is required");

  const data = await apiRequest(`/products/${encodeURIComponent(id)}`, {
    signal,
  });
  return normalize(data.product);
};

// Get product + related products
export const getProductWithRelated = async (id, signal) => {
  if (!id) throw new Error("Product ID is required");

  const data = await apiRequest(`/products/${encodeURIComponent(id)}`, {
    signal,
  });
  return {
    product: normalize(data.product),
    related: (data.related || []).map(normalize),
  };
};

// Get all categories (slug strings)
export const getAllCategories = async (signal) => {
  const cats = await apiRequest("/products/categories", { signal });
  return cats.map((c) => c.slug);
};

// Categories with name + icon
export const getCategoryList = async (signal) => {
  return apiRequest("/products/categories", { signal });
};

// Get products by category
export const getProductsByCategory = async (category, signal) => {
  if (!category) {
    throw new Error("Category is required");
  }

  const data = await apiRequest(
    `/products/category/${encodeURIComponent(category)}?limit=100`,
    { signal }
  );
  return data.products.map(normalize);
};

// Search products
export const searchProducts = async (query, signal) => {
  const term = query.trim();
  if (!term) return getAllProducts(signal);

  const data = await apiRequest(
    `/products/search?q=${encodeURIComponent(term)}&limit=100`,
    { signal }
  );
  return data.products.map(normalize);
};

// Filter and sort on client
export const filterProducts = (
  products,
  { category = "all", query = "", sort = "default" } = {}
) => {
  let result = [...products];

  if (category !== "all") {
    result = result.filter((product) => product.category === category);
  }

  if (query.trim()) {
    const term = query.trim().toLowerCase();

    result = result.filter(
      (product) =>
        product.title.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term) ||
        product.category.toLowerCase().includes(term)
    );
  }

  switch (sort) {
    case "price-low":
      result.sort((a, b) => a.price - b.price);
      break;

    case "price-high":
      result.sort((a, b) => b.price - a.price);
      break;

    case "rating":
      result.sort((a, b) => b.rating.rate - a.rating.rate);
      break;

    case "name":
      result.sort((a, b) => a.title.localeCompare(b.title));
      break;

    default:
      break;
  }

  return result;
};

export default api;