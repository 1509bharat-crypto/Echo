const express = require('express');
const { Pool } = require('pg');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

/**
 * GET /api/photos/pending
 * Get the next pending photo to review
 * Returns the oldest unreviewed photo
 */
router.get('/pending', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, file_path AS file_url, uploaded_at
       FROM photos
       WHERE user_id = $1 AND status = 'pending'
       ORDER BY uploaded_at ASC
       LIMIT 1`,
      [req.userId]
    );

    if (result.rows.length === 0) {
      return res.json({ photo: null, message: 'No pending photos' });
    }

    res.json({ photo: result.rows[0] });

  } catch (err) {
    console.error('Get pending photo error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

/**
 * PUT /api/photos/:id/like
 * Mark a photo as liked
 */
router.put('/:id/like', authenticateToken, async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `UPDATE photos
       SET status = 'liked', reviewed_at = NOW()
       WHERE id = $1 AND user_id = $2
       RETURNING id, file_path AS file_url, status, reviewed_at`,
      [id, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Photo not found' });
    }

    res.json({
      message: 'Photo liked',
      photo: result.rows[0]
    });

  } catch (err) {
    console.error('Like photo error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

/**
 * PUT /api/photos/:id/dislike
 * Mark a photo as disliked
 */
router.put('/:id/dislike', authenticateToken, async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `UPDATE photos
       SET status = 'disliked', reviewed_at = NOW()
       WHERE id = $1 AND user_id = $2
       RETURNING id, file_path AS file_url, status, reviewed_at`,
      [id, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Photo not found' });
    }

    res.json({
      message: 'Photo disliked',
      photo: result.rows[0]
    });

  } catch (err) {
    console.error('Dislike photo error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

/**
 * GET /api/photos/liked
 * Get all liked photos for the gallery
 * Returns photos in reverse chronological order (newest first)
 */
router.get('/liked', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, file_path AS file_url, reviewed_at
       FROM photos
       WHERE user_id = $1 AND status = 'liked'
       ORDER BY reviewed_at DESC`,
      [req.userId]
    );

    res.json(result.rows);

  } catch (err) {
    console.error('Get liked photos error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

/**
 * GET /api/photos/stats
 * Get user's photo statistics
 */
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         COUNT(*) AS total,
         COUNT(*) FILTER (WHERE status = 'pending') AS pending,
         COUNT(*) FILTER (WHERE status = 'liked') AS liked,
         COUNT(*) FILTER (WHERE status = 'disliked') AS disliked
       FROM photos
       WHERE user_id = $1`,
      [req.userId]
    );

    const stats = result.rows[0];

    res.json({
      total: parseInt(stats.total),
      pending: parseInt(stats.pending),
      liked: parseInt(stats.liked),
      disliked: parseInt(stats.disliked)
    });

  } catch (err) {
    console.error('Get stats error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

/**
 * GET /api/photos/all
 * Get all photos with optional status filter
 * Query params: ?status=pending|liked|disliked
 */
router.get('/all', authenticateToken, async (req, res) => {
  const { status } = req.query;

  try {
    let query = `
      SELECT id, file_path AS file_url, status, uploaded_at, reviewed_at
      FROM photos
      WHERE user_id = $1
    `;
    const params = [req.userId];

    if (status && ['pending', 'liked', 'disliked'].includes(status)) {
      query += ' AND status = $2';
      params.push(status);
    }

    query += ' ORDER BY uploaded_at DESC';

    const result = await pool.query(query, params);

    res.json(result.rows);

  } catch (err) {
    console.error('Get all photos error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

/**
 * PUT /api/photos/:id/reset
 * Reset a photo's status back to pending
 * Useful for "undo" functionality
 */
router.put('/:id/reset', authenticateToken, async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `UPDATE photos
       SET status = 'pending', reviewed_at = NULL
       WHERE id = $1 AND user_id = $2
       RETURNING id, file_path AS file_url, status`,
      [id, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Photo not found' });
    }

    res.json({
      message: 'Photo reset to pending',
      photo: result.rows[0]
    });

  } catch (err) {
    console.error('Reset photo error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
