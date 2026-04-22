// routes/recommendation.routes.js
const express = require('express');
const {
  getUserRecommendations,
  generateMyRecommendations,
  createRecommendation,
  deleteRecommendation,
} = require('../controllers/recommendation.controller');
const authenticateToken = require('../middleware/auth.middleware');

const router = express.Router();

// GET /api/recommendations/ - Get recommendations for logged-in user
router.get('/', authenticateToken, getUserRecommendations);

// POST /api/recommendations/generate - Generate new recommendations for the user
router.post('/generate', authenticateToken, generateMyRecommendations);

// POST /api/recommendations/ - Create a manual recommendation (admin)
router.post('/', authenticateToken, createRecommendation); // Add admin check middleware here

// DELETE /api/recommendations/:id - Delete a recommendation
router.delete('/:id', authenticateToken, deleteRecommendation);

module.exports = router;