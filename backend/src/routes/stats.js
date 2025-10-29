const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const { mean } = require('../utils/stats');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

let cache = { mtimeMs: 0, stats: null };

async function computeStats() {
  const [raw, stat] = await Promise.all([fs.readFile(DATA_PATH, 'utf8'), fs.stat(DATA_PATH)]);
  const items = JSON.parse(raw);
  const stats = {
    total: items.length,
    averagePrice: mean(items.map(i => i.price))
  };
  cache = { mtimeMs: stat.mtimeMs, stats };
  return stats;
}

async function getStats() {
  const stat = await fs.stat(DATA_PATH);
  if (cache.stats && cache.mtimeMs === stat.mtimeMs) return cache.stats;
  return computeStats();
}

// GET /api/stats
router.get('/', async (req, res, next) => {
  try {
    const stats = await getStats();
    res.json(stats);
  } catch (err) {
    next(err);
  }
});

module.exports = router;