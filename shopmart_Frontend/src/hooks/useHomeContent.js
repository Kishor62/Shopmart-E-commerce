// src/hooks/useHomeContent.js
import { useEffect, useState } from "react";
import { api } from "../api";

const REFRESH_MS = 60_000; // har 1 minute mein banner/cards dubara check

// Banner slides + feature cards laata hai (admin dashboard se manage hote hain).
// Admin kuch badle to 1 minute ke andar ya tab par wapas aate hi apne aap update.
export default function useHomeContent() {
  const [data, setData] = useState({ slides: [], cards: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const load = () =>
      api
        .get("/home-content", { signal: controller.signal, params: { t: Date.now() } }) // t = browser cache bypass
        .then((res) => {
          setData({ slides: res.data.slides || [], cards: res.data.cards || [] });
          setError("");
        })
        .catch((e) => {
          if (e.name !== "CanceledError") setError("Could not load home content");
        })
        .finally(() => setLoading(false));

    load();
    const timer = setInterval(load, REFRESH_MS);
    const onVisible = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      controller.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return { ...data, loading, error };
}
