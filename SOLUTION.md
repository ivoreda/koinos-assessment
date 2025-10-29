# SOLUTION

Summary
- Backend
  - Converted blocking fs calls to async fs.promises in routes (items, stats).
  - Implemented server-side pagination and query (q) in GET /api/items.
  - Cached computed /api/stats by checking file mtime to avoid recalculating on every request.
  - Replaced unsafe/error-prone middleware with standard notFound/errorHandler, exported Express `app` for tests.
  - Added Jest + supertest tests for items routes (see backend tests).

- Frontend
  - Fixed potential memory-leak by using AbortController in components and passing signal into fetch calls (DataContext.fetchItems accepts signal).
  - Implemented server-side pagination + search integration in DataContext and Items page.
  - Integrated react-window for virtualization to keep UI responsive for large lists.
  - Added frontend tests (Jest + React Testing Library) for DataContext and Items page.

Trade-offs and notes
- Caching /api/stats uses file mtime; it's simple and effective for file-backed datasets but not suitable if multiple writers concurrently modify data or if data is stored in DB. For larger deployments, prefer an in-memory aggregation updated on write operations or a dedicated analytics store.
- The DataContext avoids updating state when the request is aborted to prevent "setState on unmounted component" errors. That means aborted requests may leave `loading` unchanged if aborted right after setting it; components that call fetch should manage UI (e.g., hide loader on unmount) — this is a deliberate trade-off to prevent stale state changes. It can be extended to ensure `loading` is cleared on abort if desired.
- Tests mock `fetch` to keep tests deterministic. They run quickly and do not depend on the backend during unit tests.

How to run
- Backend
  - cd backend
  - npm install
  - npm test
  - npm start
- Frontend
  - cd frontend
  - npm install
  - npm test
  - npm start

Files added/modified (high level)
- backend: async IO in routes, cached stats, tests
- frontend: DataContext (signal-aware), Items page (virtualized), tests
- SOLUTION.md (this file)