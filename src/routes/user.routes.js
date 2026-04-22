const express = require('express');

const {

  getUserProfile,

  updateUserProfile,

  changePassword,

  getAllUsers,

  deleteUserAccount,

  upgradeToRetailer,

} = require('../controllers/user.controller');


const authenticateToken =
require('../middleware/auth.middleware');


const router = express.Router();


// ✅ GET PROFILE
router.get(
'/profile',
authenticateToken,
getUserProfile
);


// ✅ UPDATE PROFILE
router.put(
'/profile',
authenticateToken,
updateUserProfile
);


// ✅ CHANGE PASSWORD
router.put(
'/change-password',
authenticateToken,
changePassword
);


// ✅ DELETE PROFILE (FIXED)
router.delete(
'/profile',
authenticateToken,
deleteUserAccount
);


// ✅ ADMIN USERS
router.get(
'/all',
authenticateToken,
getAllUsers
);


// ✅ UPGRADE RETAILER
router.post(
'/upgrade-retailer',
authenticateToken,
upgradeToRetailer
);


module.exports = router;
