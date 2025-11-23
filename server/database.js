const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'tinylink.db');

// Initialize database
let dbReady = false;
let db;

// Initialize database and tables
function initializeDatabase() {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('Error opening database:', err.message);
        return reject(err);
      }
      console.log('Connected to SQLite database');
      
      // Create tables
      db.serialize(() => {
        db.run(`
          CREATE TABLE IF NOT EXISTS links (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            short_code TEXT UNIQUE NOT NULL,
            original_url TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            click_count INTEGER DEFAULT 0
          )
        `, (err) => {
          if (err) {
            console.error('Error creating links table:', err.message);
            return reject(err);
          }
          console.log('Links table ready');
          dbReady = true;
          resolve();
        });
      });
    });
  });
}

// Initialize database immediately
initializeDatabase().catch((err) => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});

// Database operations
const dbOperations = {
  // Create a new link
  createLink: (shortCode, originalUrl) => {
    return new Promise((resolve, reject) => {
      const sql = `INSERT INTO links (short_code, original_url) VALUES (?, ?)`;
      db.run(sql, [shortCode, originalUrl], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({
            id: this.lastID,
            short_code: shortCode,
            original_url: originalUrl,
            created_at: new Date().toISOString(),
            click_count: 0
          });
        }
      });
    });
  },

  // Get link by short code
  getLinkByShortCode: (shortCode) => {
    return new Promise((resolve, reject) => {
      const sql = `SELECT * FROM links WHERE short_code = ?`;
      db.get(sql, [shortCode], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  },

  // Get all links
  getAllLinks: () => {
    return new Promise((resolve, reject) => {
      const sql = `SELECT * FROM links ORDER BY created_at DESC`;
      db.all(sql, [], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  },

  // Delete link by short code
  deleteLink: (shortCode) => {
    return new Promise((resolve, reject) => {
      const sql = `DELETE FROM links WHERE short_code = ?`;
      db.run(sql, [shortCode], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ deleted: this.changes > 0 });
        }
      });
    });
  },

  // Increment click count
  incrementClickCount: (shortCode) => {
    return new Promise((resolve, reject) => {
      const sql = `UPDATE links SET click_count = click_count + 1 WHERE short_code = ?`;
      db.run(sql, [shortCode], (err) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  },

  // Update link by short code
  updateLink: (shortCode, originalUrl) => {
    return new Promise((resolve, reject) => {
      const sql = `UPDATE links SET original_url = ? WHERE short_code = ?`;
      db.run(sql, [originalUrl, shortCode], function(err) {
        if (err) {
          reject(err);
        } else {
          if (this.changes === 0) {
            reject(new Error('Link not found'));
          } else {
            // Return updated link
            dbOperations.getLinkByShortCode(shortCode)
              .then(link => resolve(link))
              .catch(reject);
          }
        }
      });
    });
  }
};

// Close database connection
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error(err.message);
    }
    console.log('Database connection closed');
    process.exit(0);
  });
});

// Wait for database to be ready
const waitForDb = () => {
  return new Promise((resolve) => {
    if (dbReady && db) {
      resolve();
    } else {
      const checkInterval = setInterval(() => {
        if (dbReady && db) {
          clearInterval(checkInterval);
          resolve();
        }
      }, 100);
    }
  });
};

module.exports = { db, dbOperations, waitForDb };

