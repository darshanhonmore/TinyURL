const express = require('express');
const router = express.Router();
const { customAlphabet } = require('nanoid');
const validUrl = require('valid-url');
const { dbOperations } = require('../database');

// Custom alphabet for shorter, URL-friendly codes
const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const generateShortCode = customAlphabet(alphabet, 8);

// Helper function to normalize URL
function normalizeUrl(url) {
  if (!url) return null;
  
  // Trim whitespace
  url = url.trim();
  
  // If URL doesn't start with http:// or https://, add https://
  if (!/^https?:\/\//i.test(url)) {
    url = 'https://' + url;
  }
  
  return url;
}

// Create a short link
router.post('/', async (req, res) => {
  try {
    const { url } = req.body;

    // Validate URL
    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    // Normalize URL (add protocol if missing)
    const normalizedUrl = normalizeUrl(url);

    if (!validUrl.isUri(normalizedUrl)) {
      return res.status(400).json({ error: 'Invalid URL format' });
    }

    // Generate unique short code
    let shortCode = generateShortCode();
    let attempts = 0;
    const maxAttempts = 10;

    // Ensure uniqueness (retry if collision)
    while (attempts < maxAttempts) {
      const existing = await dbOperations.getLinkByShortCode(shortCode);
      if (!existing) {
        break;
      }
      shortCode = generateShortCode();
      attempts++;
    }

    if (attempts >= maxAttempts) {
      return res.status(500).json({ error: 'Failed to generate unique short code' });
    }

    // Create link with normalized URL
    const link = await dbOperations.createLink(shortCode, normalizedUrl);
    
    // Get base URL - always use backend URL (port 5000 in dev, or actual host in production)
    const port = process.env.PORT || 5000;
    const baseUrl = process.env.NODE_ENV === 'production' 
      ? `${req.protocol}://${req.get('host')}`
      : `${req.protocol}://localhost:${port}`;
    
    res.status(201).json({
      id: link.id,
      short_code: link.short_code,
      original_url: link.original_url,
      created_at: link.created_at,
      click_count: link.click_count || 0,
      short_url: `${baseUrl}/${shortCode}`
    });
  } catch (error) {
    console.error('Error creating link:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all links
router.get('/', async (req, res) => {
  try {
    const links = await dbOperations.getAllLinks();
    
    // Get base URL - always use backend URL (port 5000 in dev, or actual host in production)
    const port = process.env.PORT || 5000;
    const baseUrl = process.env.NODE_ENV === 'production' 
      ? `${req.protocol}://${req.get('host')}`
      : `${req.protocol}://localhost:${port}`;
    
    const linksWithShortUrl = links.map(link => ({
      id: link.id,
      short_code: link.short_code,
      original_url: link.original_url,
      created_at: link.created_at,
      click_count: link.click_count || 0,
      short_url: `${baseUrl}/${link.short_code}`
    }));

    res.json(linksWithShortUrl);
  } catch (error) {
    console.error('Error fetching links:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get link by short code
router.get('/:shortCode', async (req, res) => {
  try {
    const { shortCode } = req.params;
    const link = await dbOperations.getLinkByShortCode(shortCode);

    if (!link) {
      return res.status(404).json({ error: 'Link not found' });
    }

    // Get base URL - always use backend URL (port 5000 in dev, or actual host in production)
    const port = process.env.PORT || 5000;
    const baseUrl = process.env.NODE_ENV === 'production' 
      ? `${req.protocol}://${req.get('host')}`
      : `${req.protocol}://localhost:${port}`;
    
    res.json({
      id: link.id,
      short_code: link.short_code,
      original_url: link.original_url,
      created_at: link.created_at,
      click_count: link.click_count || 0,
      short_url: `${baseUrl}/${link.short_code}`
    });
  } catch (error) {
    console.error('Error fetching link:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update a link
router.put('/:shortCode', async (req, res) => {
  try {
    const { shortCode } = req.params;
    const { url } = req.body;
    console.log(`[PUT] Attempting to update link with shortCode: ${shortCode}`, { url });

    // Validate URL
    if (!url) {
      console.log(`[PUT] Missing URL parameter`);
      return res.status(400).json({ error: 'URL is required' });
    }

    // Normalize URL (add protocol if missing)
    const normalizedUrl = normalizeUrl(url);
    console.log(`[PUT] Normalized URL: ${normalizedUrl}`);

    if (!validUrl.isUri(normalizedUrl)) {
      console.log(`[PUT] Invalid URL format: ${normalizedUrl}`);
      return res.status(400).json({ error: 'Invalid URL format' });
    }

    console.log(`[PUT] Updating link in database...`);
    const updatedLink = await dbOperations.updateLink(shortCode, normalizedUrl);
    console.log(`[PUT] Link updated successfully:`, updatedLink);
    
    // Get base URL - always use backend URL (port 5000 in dev, or actual host in production)
    const port = process.env.PORT || 5000;
    const baseUrl = process.env.NODE_ENV === 'production' 
      ? `${req.protocol}://${req.get('host')}`
      : `${req.protocol}://localhost:${port}`;
    
    res.json({
      id: updatedLink.id,
      short_code: updatedLink.short_code,
      original_url: updatedLink.original_url,
      created_at: updatedLink.created_at,
      click_count: updatedLink.click_count || 0,
      short_url: `${baseUrl}/${updatedLink.short_code}`
    });
  } catch (error) {
    if (error.message === 'Link not found') {
      return res.status(404).json({ error: 'Link not found' });
    }
    console.error('Error updating link:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete a link
router.delete('/:shortCode', async (req, res) => {
  try {
    const { shortCode } = req.params;
    console.log(`[DELETE] Attempting to delete link with shortCode: ${shortCode}`);
    
    const result = await dbOperations.deleteLink(shortCode);
    console.log(`[DELETE] Result:`, result);

    if (!result.deleted) {
      console.log(`[DELETE] Link not found: ${shortCode}`);
      return res.status(404).json({ error: 'Link not found' });
    }

    console.log(`[DELETE] Successfully deleted link: ${shortCode}`);
    res.json({ message: 'Link deleted successfully', shortCode });
  } catch (error) {
    console.error('[DELETE] Error deleting link:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// Redirect to original URL
router.get('/:shortCode/redirect', async (req, res) => {
  try {
    const { shortCode } = req.params;
    const link = await dbOperations.getLinkByShortCode(shortCode);

    if (!link) {
      return res.status(404).json({ error: 'Link not found' });
    }

    // Increment click count
    await dbOperations.incrementClickCount(shortCode);

    // Redirect to original URL
    res.redirect(302, link.original_url);
  } catch (error) {
    console.error('Error redirecting:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;

