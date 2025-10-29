import React, { useEffect } from "react";
import { render, screen, waitFor, cleanup } from "@testing-library/react";
import { DataProvider, useData } from "../state/DataContext";

afterEach(() => {
  cleanup();
  jest.restoreAllMocks();
});

function Tester() {
  const { items, total, error, fetchItems } = useData();
  useEffect(() => {
    fetchItems();
  }, [fetchItems]);
  return (
    <div>
      <div data-testid="items-count">{items.length}</div>
      <div data-testid="total">{total}</div>
      <div data-testid="error">{error || ""}</div>
    </div>
  );
}

test("fetchItems loads items and total (happy path)", async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      items: [{ id: 1, name: "Item 1" }],
      total: 1,
      page: 1,
      pageSize: 20,
      q: "",
    }),
  });

  render(
    <DataProvider>
      <Tester />
    </DataProvider>
  );

  await waitFor(() =>
    expect(screen.getByTestId("items-count").textContent).toBe("1")
  );
  expect(screen.getByTestId("total").textContent).toBe("1");
  expect(screen.getByTestId("error").textContent).toBe("");
});

test("fetchItems sets error on non-ok response", async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: false,
    status: 500,
    statusText: "Server Error",
  });

  render(
    <DataProvider>
      <Tester />
    </DataProvider>
  );

  await waitFor(() =>
    expect(screen.getByTestId("error").textContent).toBe(
      "Failed to fetch items"
    )
  );
});

test("fetchItems uses overrides for query params", async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      items: [],
      total: 0,
      page: 2,
      pageSize: 10,
      q: "foo",
    }),
  });

  function Caller() {
    const { fetchItems } = useData();
    useEffect(() => {
      // call with overrides
      fetchItems({ page: 2, pageSize: 10, q: "foo" });
    }, [fetchItems]);
    return <div />;
  }

  render(
    <DataProvider>
      <Caller />
    </DataProvider>
  );

  await waitFor(() => expect(global.fetch).toHaveBeenCalled());
  const calledUrl = global.fetch.mock.calls[0][0];
  expect(calledUrl).toContain("page=2");
  expect(calledUrl).toContain("pageSize=10");
  expect(calledUrl).toContain("q=foo");
});
