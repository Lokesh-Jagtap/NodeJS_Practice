const express = require("express");
const profileRouter = express.Router();
const { userAuth } = require("../middleware/auth");



//Profile API
profileRouter.get("/profile",userAuth, async (req, res) => {
  try {
    const user = req.user;

    // console.log("User from profile API: ", user);
     res.send(user);
  }
  catch (err) {
    return res.status(400).send("Error while reading cookies" + err.message);
  }
});


module.exports = { profileRouter };