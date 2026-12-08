const express = require("express");
const requestRouter = express.Router();
const { userAuth } = require("../middleware/auth");


//Send Connection Request API
requestRouter.post("/sendConnectionRequest", userAuth, async (req, res) => {
  try {
    const user = req.user;
    // console.log(user.firstName + " is sending a connection request");

    res.send(user.firstName + " is sending a connection request");
  } catch (err) {
    res.status(400).send("Error while sending connection request" + err.message);
  }
});

module.exports = { requestRouter };