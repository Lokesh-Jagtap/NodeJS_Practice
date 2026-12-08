const express = require("express");
const bcrypt = require("bcrypt");
const profileRouter = express.Router();
const { userAuth } = require("../middleware/auth");
const {
  validateProfileEditData,
  validatePasswordChangeData,
} = require("../utils/validations");

//Profile View API
profileRouter.get("/profile/view", userAuth, async (req, res) => {
  try {
    const user = req.user;

    // console.log("User from profile API: ", user);
    res.send(user);
  } catch (err) {
    return res.status(400).send("Error while reading cookies" + err.message);
  }
});

//Profile Edit API
profileRouter.patch("/profile/edit", userAuth, async (req, res) => {
  try {
    if (!validateProfileEditData(req)) {
      return res.status(400).send("Invalid fields to update");
    }

    //retrieve the user from the request object, which was set by the userAuth middleware
    const loggedInUser = req.user;

    //now lets save the updated fields in the user object
    /* keys from object , object from req.body,
        loop over it and for each field coming from req.user,
        update it in database  
    */

    Object.keys(req.body).forEach((field) => {
      loggedInUser[field] = req.body[field];
    });

    /* below console.log shows the updated user object in memory, 
      but not yet saved in database*/

    // console.log("User from profile edit API: ", loggedInUser);

    //save the updated user object in database
    await loggedInUser.save();

    //send response to client
    // res.send("Profile updated successfully");

    /*BEST PRACTICE TO SEND RESPONSE
      IT IS TO UPDATE THE PROFILE IN UI*/
    res.json({
      message: "Profile updated successfully",
      data: loggedInUser,
    });
  } catch (err) {
    res.status(400).send("Error while editing profile" + err.message);
  }
});

//Profile password change API
profileRouter.patch("/profile/changePassword", userAuth, async (req, res) => {
  try {
    validatePasswordChangeData(req);

    const { oldPassword, newPassword } = req.body;
    const loggedInUser = req.user;

    // Check if the old password is correct
    const isMatch = await loggedInUser.validatePassword(oldPassword);
    if (!isMatch) {
      return res.status(400).send("Old password is incorrect");
    }

     // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update the password
    loggedInUser.password = hashedPassword;
    
    await loggedInUser.save();

    res.json({
      message: "Password updated successfully",
    });
  } catch (err) {
    res.status(400).send("Error while changing password" + err.message);
  }
});

module.exports = { profileRouter };
