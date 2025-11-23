const express = require('express');
const cors = require('cors');
const path = require('path');
const { dbOperations } = require('./database');
const linkRoutes = require('./routes/links');
const healthRoutes = require('./routes/health');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  if (req.body && Object.keys(req.body).length > 0) {
    console.log('Request body:', req.body);
  }
  next();
});

// API Routes
app.use('/api/links', linkRoutes);
app.use('/api/health', healthRoutes);

// Serve static files from React app in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/build')));
}

// Redirect route (must be after API routes to catch short codes)
// This will handle /:shortCode redirects
app.get('/:shortCode', async (req, res, next) => {
  // Skip if it's an API route or static file request
  if (req.path.startsWith('/api') || 
      req.path.match(/\.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$/)) {
    return next();
  }

  try {
    const { shortCode } = req.params;
    
    // Validate short code format (alphanumeric, 6-12 characters)
    if (!/^[a-zA-Z0-9]{6,12}$/.test(shortCode)) {
      return next(); // Let React handle it
    }

    const link = await dbOperations.getLinkByShortCode(shortCode);

    if (!link) {
      return next(); // Let React handle 404
    }

    // Increment click count
    await dbOperations.incrementClickCount(shortCode);

    // Redirect to original URL
    res.redirect(302, link.original_url);
  } catch (error) {
    console.error('Error redirecting:', error);
    next(); // Let React handle errors
  }
});

// Serve React app for all other routes in production
if (process.env.NODE_ENV === 'production') {
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/build/index.html'));
  });
}

// Start server after database is ready
const { waitForDb } = require('./database');

waitForDb().then(() => {
  const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/api/health`);
  });

  // Handle port conflict errors gracefully
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`\n❌ Error: Port ${PORT} is already in use!`);
      console.error(`\nTo fix this, you can:`);
      console.error(`1. Kill the process using port ${PORT}:`);
      console.error(`   Windows: netstat -ano | findstr :${PORT}`);
      console.error(`   Then: taskkill /PID <PID> /F`);
      console.error(`\n2. Or use a different port by setting PORT environment variable:`);
      console.error(`   PORT=5001 npm run dev\n`);
      process.exit(1);
    } else {
      console.error('Server error:', err);
      process.exit(1);
    }
  });
}).catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

module.exports = app;

