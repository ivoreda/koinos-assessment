import React, { useEffect } from "react";
import { useData } from "../state/DataContext";
import { Link } from "react-router-dom";
import { FixedSizeList as List } from "react-window";

function Items() {
  const {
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
  } = useData();

  useEffect(() => {
    const controller = new AbortController();
    fetchItems({}, controller.signal);
    return () => controller.abort();
  }, [fetchItems, page, pageSize, q]);

  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const canPrev = page > 1;
  const canNext = page < pageCount;

  const Row = ({ index, style }) => {
    const item = items[index];
    return (
      <div
        style={{
          ...style,
          display: "flex",
          alignItems: "center",
          padding: "8px 12px",
          borderBottom: "1px solid #eee",
        }}
      >
        <Link to={"/items/" + item.id}>{item.name}</Link>
      </div>
    );
  };

  return (
    <div style={{ padding: 16 }}>
      <h2>Items</h2>

      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <input
          aria-label="Search items"
          placeholder="Search..."
          value={q}
          onChange={(e) => {
            setPage(1);
            setQ(e.target.value);
          }}
        />
        <select
          aria-label="Page size"
          value={pageSize}
          onChange={(e) => {
            setPage(1);
            setPageSize(parseInt(e.target.value, 10));
          }}
        >
          <option value={10}>10</option>
          <option value={20}>20</option>
          <option value={50}>50</option>
        </select>
        <button
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={!canPrev}
        >
          Prev
        </button>
        <span>
          Page {page} / {pageCount}
        </span>
        <button
          onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
          disabled={!canNext}
        >
          Next
        </button>
      </div>

      {loading && <p>Loading…</p>}
      {error && (
        <p role="alert" style={{ color: "red" }}>
          {error}
        </p>
      )}
      {!loading && items.length === 0 && <p>No results</p>}

      {items.length > 0 && (
        <List
          height={400}
          itemCount={items.length}
          itemSize={48}
          width={"100%"}
        >
          {Row}
        </List>
      )}
    </div>
  );
}

export default Items;
