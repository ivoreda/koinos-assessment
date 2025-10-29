import React from "react";
import { render, screen, waitFor, cleanup } from "@testing-library/react";
import { DataProvider } from "../state/DataContext";
import Items from "../pages/Items";
import { BrowserRouter } from "react-router-dom";

afterEach(() => {
  cleanup();
  jest.restoreAllMocks();
});

test("Items renders list from API and shows items", async () => {
  const items = Array.from({ length: 5 }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
  }));
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ items, total: 5, page: 1, pageSize: 20, q: "" }),
  });

  render(
    <BrowserRouter>
      <DataProvider>
        <Items />
      </DataProvider>
    </BrowserRouter>
  );

  // Avoid jest-dom matcher; just assert element is found
  await waitFor(() => expect(screen.queryByText("Item 1")).not.toBeNull());
  expect(screen.queryByText("Item 5")).not.toBeNull();
});
