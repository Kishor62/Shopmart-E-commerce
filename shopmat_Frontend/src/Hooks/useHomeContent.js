// src/hooks/useHomeContent.js
import { useEffect, useState } from "react";
import { api } from "../api";

// Loads banner slides + feature cards that the admin manages from the dashboard.
export default function useHomeContent() {
  const [data, setData] = useState({ slides: [], cards: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    api
      .get("/home-content", { signal: controller.signal })
      .then((res) => setData({ slides: res.data.slides, cards: res.data.cards }))
      .catch((e) => {
        if (e.name !== "CanceledError") setError("Could not load home content");
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  return { ...data, loading, error };
}
