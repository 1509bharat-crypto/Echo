const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const { Pool } = require('pg');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Allowed file types
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/heic'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

// Configure Multer storage
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads', req.userId);

    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (err) {
      cb(err);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `photo-${uniqueSuffix}${ext}`);
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  if (ALLOWED_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, WEBP, and HEIC images are allowed.'));
  }
};

// Multer upload configuration
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE
  }
});

/**
 * POST /api/upload
 * Upload one or multiple photos
 * Requires authentication
 */
router.post('/', authenticateToken, upload.array('photos', 50), async (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: 'No files uploaded' });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const uploadedPhotos = [];

    for (const file of req.files) {
      // Store relative path for database
      const filePath = `/uploads/${req.userId}/${file.filename}`;

      // Insert photo record
      const result = await client.query(
        `INSERT INTO photos (user_id, file_path, status)
         VALUES ($1, $2, 'pending')
         RETURNING id, file_path, status, uploaded_at`,
        [req.userId, filePath]
      );

      uploadedPhotos.push({
        id: result.rows[0].id,
        file_url: filePath,
        status: result.rows[0].status,
        uploaded_at: result.rows[0].uploaded_at,
        original_name: file.originalname,
        size: file.size
      });
    }

    await client.query('COMMIT');

    res.status(201).json({
      message: `Successfully uploaded ${uploadedPhotos.length} photo(s)`,
      photos: uploadedPhotos
    });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Upload error:', err);

    // Clean up uploaded files on error
    for (const file of req.files) {
      try {
        await fs.unlink(file.path);
      } catch (unlinkErr) {
        console.error('Error deleting file:', unlinkErr);
      }
    }

    res.status(500).json({ error: 'Server error during upload' });
  } finally {
    client.release();
  }
});

/**
 * DELETE /api/upload/:photoId
 * Delete a photo (file and database record)
 * Requires authentication
 */
router.delete('/:photoId', authenticateToken, async (req, res) => {
  const { photoId } = req.params;

  try {
    // Get photo info
    const result = await pool.query(
      'SELECT file_path FROM photos WHERE id = $1 AND user_id = $2',
      [photoId, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Photo not found' });
    }

    const filePath = path.join(__dirname, '..', result.rows[0].file_path);

    // Delete from database
    await pool.query(
      'DELETE FROM photos WHERE id = $1 AND user_id = $2',
      [photoId, req.userId]
    );

    // Delete file from disk
    try {
      await fs.unlink(filePath);
    } catch (err) {
      console.error('Error deleting file from disk:', err);
      // Continue anyway - database record is deleted
    }

    res.json({ message: 'Photo deleted successfully' });

  } catch (err) {
    console.error('Delete photo error:', err);
    res.status(500).json({ error: 'Server error during deletion' });
  }
});

// Error handling middleware for Multer
router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File too large. Maximum size is 10MB.' });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({ error: 'Too many files. Maximum is 50 files per upload.' });
    }
    return res.status(400).json({ error: err.message });
  }

  if (err) {
    return res.status(400).json({ error: err.message });
  }

  next();
});

module.exports = router;
