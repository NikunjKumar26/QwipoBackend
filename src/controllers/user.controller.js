const User = require('../models/user.model');
const bcrypt = require('bcryptjs');


// ✅ GET PROFILE
async function getUserProfile(req, res) {

  try {

    const user =
      await User
      .findById(req.user.userId)
      .select('-password');

    if (!user)
      return res
      .status(404)
      .json({ message: 'User not found' });

    res.json(user);

  }

  catch (err) {

    res
    .status(500)
    .json({ message: err.message });

  }

}



// ✅ UPDATE PROFILE (FIXED)
async function updateUserProfile(req, res) {

  try {

    const {
      name,
      email,
      phone,
      address,
      description
    } = req.body;

    const userId = req.user.userId;


    // check email exists
    if (email) {

      const existing =
        await User.findOne({

          email,

          _id: { $ne: userId }

        });

      if (existing)

        return res.status(400)
        .json({

          message:
          'Email already in use'

        });

    }



    const updatedUser =
      await User.findByIdAndUpdate(

        userId,

        {

          name,

          email,

          phone,

          address,

          description   // ✅ FIXED

        },

        {

          new: true,

          runValidators: true

        }

      )
      .select('-password');



    if (!updatedUser)

      return res.status(404)
      .json({

        message:
        'User not found'

      });



    res.json({

      message:
      'Profile updated successfully',

      user: updatedUser

    });

  }

  catch (err) {

    res.status(400)
    .json({

      message:
      err.message

    });

  }

}



// ✅ CHANGE PASSWORD
async function changePassword(req, res) {

  try {

    const {
      currentPassword,
      newPassword
    } = req.body;

    const user =
      await User.findById(
        req.user.userId
      );


    if (!user)

      return res
      .status(404)
      .json({

        message:
        'User not found'

      });



    const valid =
      await bcrypt.compare(

        currentPassword,

        user.password

      );


    if (!valid)

      return res
      .status(400)
      .json({

        message:
        'Current password incorrect'

      });



    user.password =
      await bcrypt.hash(
        newPassword,
        10
      );


    await user.save();



    res.json({

      message:
      'Password changed successfully'

    });

  }

  catch (err) {

    res.status(500)
    .json({

      message:
      err.message

    });

  }

}



// ✅ DELETE ACCOUNT
async function deleteUserAccount(req, res) {

  try {

    await User.findByIdAndDelete(

      req.user.userId

    );

    res.json({

      message:
      'Account deleted successfully'

    });

  }

  catch (err) {

    res.status(500)
    .json({

      message:
      err.message

    });

  }

}



// ✅ UPGRADE RETAILER
async function upgradeToRetailer(req, res) {

  try {

    const user =
      await User.findById(
        req.user.userId
      );


    if (!user)

      return res.status(404)
      .json({

        message:
        'User not found'

      });


    user.role =
      'retailer';


    await user.save();


    res.json({

      message:
      'Upgraded successfully',

      user

    });

  }

  catch (err) {

    res.status(500)
    .json({

      message:
      err.message

    });

  }

}

// ✅ GET ALL USERS
async function getAllUsers(req, res) {

  try {

    const users =
      await User.find()
      .select('-password');

    res.json(users);

  }

  catch (err) {

    res.status(500).json({

      message: err.message

    });

  }

}




// ✅ EXPORT (FIXED)
module.exports = {

  getUserProfile,

  updateUserProfile,

  changePassword,

  getAllUsers,

  deleteUserAccount,

  upgradeToRetailer

};

