import React, { createContext, useCallback, useContext, useState } from "react";

const DataContext = createContext();

export function DataProvider({ children }) {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchItems = useCallback(
    async (overrides = {}, signal) => {
      const params = new URLSearchParams({
        page: String(overrides.page ?? page),
        pageSize: String(overrides.pageSize ?? pageSize),
        q: String(overrides.q ?? q),
      });
      try {
        setLoading(true);
        setError(null);
        const res = await fetch("/api/items?" + params.toString(), { signal });
        if (!res.ok) throw new Error("Failed to fetch items");
        const json = await res.json();
        if (signal?.aborted) return;
        setItems(json.items || []);
        setTotal(json.total || 0);
        setPage(json.page || 1);
        setPageSize(json.pageSize || 20);
        setQ(json.q || "");
      } catch (e) {
        if (!signal?.aborted) setError(e.message || "Error");
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [page, pageSize, q]
  );

  return (
    <DataContext.Provider
      value={{
        items,
        total,
        page,
        pageSize,
        q,
        loading,
        error,
        setPage,
        setPageSize,
        setQ,
        fetchItems,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);
