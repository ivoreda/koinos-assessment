const express = require("express");
const fs = require("fs").promises;
const path = require("path");
const router = express.Router();
const DATA_PATH = path.join(__dirname, "../../../data/items.json");

// Async utils to read/write JSON
async function readData() {
  const raw = await fs.readFile(DATA_PATH, "utf8");
  return JSON.parse(raw);
}
async function writeData(data) {
  await fs.writeFile(DATA_PATH, JSON.stringify(data, null, 2), "utf8");
}

// GET /api/items
router.get("/", async (req, res, next) => {
  try {
    const data = await readData();
    const { q = "", page = "1", pageSize = "20" } = req.query;

    let results = data;
    if (q) {
      const ql = String(q).toLowerCase();
      results = results.filter((item) => item.name.toLowerCase().includes(ql));
    }

    const p = Math.max(1, parseInt(page, 10) || 1);
    const ps = Math.max(1, parseInt(pageSize, 10) || 20);
    const start = (p - 1) * ps;
    const paged = results.slice(start, start + ps);

    res.json({
      items: paged,
      total: results.length,
      page: p,
      pageSize: ps,
      q: q || "",
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/items/:id
router.get("/:id", async (req, res, next) => {
  try {
    const data = await readData();
    const item = data.find((i) => i.id === parseInt(req.params.id, 10));
    if (!item) {
      const err = new Error("Item not found");
      err.status = 404;
      throw err;
    }
    res.json(item);
  } catch (err) {
    next(err);
  }
});

// POST /api/items
router.post("/", async (req, res, next) => {
  try {
    // Minimal validation
    const { name, category, price } = req.body || {};
    if (!name || !category || typeof price !== "number") {
      const err = new Error("Invalid payload");
      err.status = 400;
      throw err;
    }
    const data = await readData();
    const item = { id: Date.now(), name, category, price };
    data.push(item);
    await writeData(data);
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
