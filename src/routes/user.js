const express = require("express");
const userRouter = express.Router();
const { userAuth } = require("../middleware/auth");
const ConnectionRequest = require("../models/connectionRequests");
const User = require("../models/user");

//Get all pending(interested) connection requests received to logged in user
userRouter.get("/user/requests/received", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user;

    //find array of all connection requests sent from and received to logged in user
    const connectionRequests = await ConnectionRequest.find({
      receiverID: loggedInUser._id,
      status: "interested",
      //populate to retrieve actual data from referenced collection
    }).populate("senderID", ["firstName", "lastName"]);

    res.json({
      message: "Data fetched successfully",
      data: connectionRequests,
    });
  } catch (err) {
    res.status(400).send("ERROR" + err.message);
  }
});

userRouter.get("/user/connections", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user;

    const connectionRequests = await ConnectionRequest.find({
      $or: [
        { receiverID: loggedInUser._id, status: "accepted" },
        { senderID: loggedInUser._id, status: "accepted" }
      ],
    }).populate("senderID", "firstName lastName").populate("receiverID", "firstName lastName");

    const data = connectionRequests.map((row)=>{
        /*
            we need to show user A connection with user B and vise versa.
            but senderID and receiverID are in Object format,
            so we are converting to String format to compare.
        */
        if(row.senderID._id.toString() === loggedInUser._id.toString()){
            return row.receiverID
        }
        return row.senderID
    })

    res.json({message: "Connection found successfully", data})

  } catch (err) {
    res.status(400).send("ERROR" + err.message);
  }
});
module.exports = userRouter;
