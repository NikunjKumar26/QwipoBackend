// controllers/recommendation.controller.js
const Recommendation = require('../models/recommendation.model');
const User = require('../models/user.model'); // Assuming your user model is in this path
const { generateRecommendationsForUser } = require('../services/recommendation.service');

// --- RETRIEVAL ---
// GET /api/recommendations/ - Retrieves pre-generated recommendations
async function getUserRecommendations(req, res) {
  try {
    const userId = req.user.userId;
    const limit = parseInt(req.query.limit) || 10;
    const recommendations = await Recommendation.getRecommendationsForUser(userId, limit);

    res.json({
      message: 'Recommendations retrieved successfully',
      count: recommendations.length,
      recommendations,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}


// --- GENERATION ---
// POST /api/recommendations/generate - Triggers the background generation for the logged-in user
async function generateMyRecommendations(req, res) {
  try {
    const userId = req.user.userId;

    // Run the service asynchronously (don't make the user wait)
    generateRecommendationsForUser(userId).catch(err => {
      console.error(`Background recommendation generation failed for user ${userId}:`, err);
    });

    res.status(202).json({
      message: 'Recommendation generation has started. Results will be available shortly.'
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

// POST /api/recommendations/generate-all (ADMIN) - Triggers generation for ALL users
async function generateForAllUsers(req, res) {
  try {
    // NOTE: In a real app, this should be a protected admin route
    console.log('Admin triggered recommendation generation for all users.');
    const users = await User.find({}, '_id'); // Get all user IDs

    // Process in the background so the admin doesn't have to wait
    (async () => {
      for (const user of users) {
        await generateRecommendationsForUser(user._id);
        // Optional small delay to avoid overwhelming the database
        await new Promise(resolve => setTimeout(resolve, 200));
      }
      console.log('Finished generating recommendations for all users.');
    })().catch(err => console.error('Error during batch recommendation generation:', err));

    res.status(202).json({ message: 'Batch recommendation generation started for all users.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}


// --- MANUAL MANAGEMENT ---
// POST /api/recommendations/ - Creates a manual recommendation (for admin use)
async function createRecommendation(req, res) {
  try {
    const { userId, productId, score, reason, metadata } = req.body;
    if (!userId || !productId || !score || !reason) {
      return res.status(400).json({
        message: 'userId, productId, score, and reason are required'
      });
    }
    const recommendation = await Recommendation.createRecommendation(
      userId,
      productId,
      score,
      reason,
      metadata
    );
    res.status(201).json({
      message: 'Recommendation created successfully',
      recommendation,
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

// DELETE /api/recommendations/:id - Deletes a specific recommendation
async function deleteRecommendation(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const recommendation = await Recommendation.findOneAndDelete({
      _id: id,
      user: userId, // Ensures users can only delete their own recommendations
    });

    if (!recommendation) {
      return res.status(404).json({ message: 'Recommendation not found' });
    }
    res.json({ message: 'Recommendation deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}


module.exports = {
  getUserRecommendations,
  generateMyRecommendations,
  generateForAllUsers,
  createRecommendation,
  deleteRecommendation,
};