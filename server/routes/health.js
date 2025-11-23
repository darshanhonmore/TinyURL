const express = require('express');
const router = express.Router();
const { db, dbOperations } = require('../database');

const startTime = Date.now();

// Health check endpoint
router.get('/', async (req, res) => {
  try {
    // Check database connectivity by trying to get links count
    if (!db) {
      return res.status(503).json({
        status: 'unhealthy',
        database: 'not initialized',
        timestamp: new Date().toISOString(),
        uptime: Math.floor((Date.now() - startTime) / 1000)
      });
    }

    // Simple database check
    db.get('SELECT 1', (err) => {
      if (err) {
        return res.status(503).json({
          status: 'unhealthy',
          database: 'disconnected',
          error: err.message,
          timestamp: new Date().toISOString(),
          uptime: Math.floor((Date.now() - startTime) / 1000)
        });
      }

      res.json({
        status: 'healthy',
        database: 'connected',
        timestamp: new Date().toISOString(),
        uptime: Math.floor((Date.now() - startTime) / 1000)
      });
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

module.exports = router;

