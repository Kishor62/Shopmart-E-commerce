// src/hooks/useCategories.js
import { useEffect, useState } from "react";
import { api } from "../api";

const ICONS = {
  mobiles: "📱", fashion: "👗", electronics: "🎧", appliances: "🧺",
  "smart-gadgets": "⌚", home: "🍳", beauty: "💄", grocery: "🥦",
};
const titleCase = (s) => s.replace(/[-_]/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());

// Categories laata hai. Agar DB mein categories collection khali hai,
// to products se hi category list bana leta hai (kuch bhi dikhne se rukta nahi).
export default function useCategories() {
  const [categories, setCategories] = useState(null);

  useEffect(() => {
    let alive = true;
    const done = (list) => alive && setCategories(list);

    api
      .get("/products/categories")
      .then(async (r) => {
        if (Array.isArray(r.data) && r.data.length) return done(r.data);
        const res = await api.get("/products", { params: { limit: 100 } });
        const slugs = [...new Set(res.data.products.map((p) => p.category).filter(Boolean))].sort();
        done(slugs.map((slug) => ({ slug, name: titleCase(slug), icon: ICONS[slug] || "🛍️" })));
      })
      .catch(() => done([]));

    return () => {
      alive = false;
    };
  }, []);

  return categories;
}
