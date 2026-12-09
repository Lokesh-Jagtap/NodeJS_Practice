const express = require("express");
const requestRouter = express.Router();
const { userAuth } = require("../middleware/auth");
const ConnectionRequest = require("../models/connectionRequests");
const User = require("../models/user");

//Send Connection Request API
/*
  As connection request is send to receiverID(toUserID)
  receiverID(toUserID) is for person in whom sender is interested
  senderID(fromUserID) is of person who has logged in
*/
requestRouter.post(
  /* 
    In below API ':' means dynamic thing, 
    so here status and receiverID we need to provide, those are dynamic.
  */
  "/request/send/:status/:receiverID",
  userAuth,
  async (req, res) => {
    try {
      //senderID(fromUserID)
      const senderID = req.user._id;

      //receiverID(toUserID)
      const receiverID = req.params.receiverID;

      //status
      const status = req.params.status;

      //Status validation so allowed status only can be used in API.
      const allowedStatus = ["ignored", "interested"];

      if (!allowedStatus.includes(status)) {
        return res.status(400).json({
          message: "Invalid status type : " + status,
        });
      }

      //receiverID validation, whether receiverID present in DB or not
      const receiver = await User.findById(receiverID);
      if (!receiver) {
        return res.status(404).json({ message: "User not found" });
      }

      //senderID and receiverID should not be same

      //Check if there is existing connection between both users
      /*
        if user A sent request as interested or ignored, user A cannot send again,
        & if user A has already sent request to user B or vice versa, 
        Both user unable to send request to each other again 
        */
      //we use $or condition here (MongoDB thing)
      const existingConnectionRequest = await ConnectionRequest.findOne({
        $or: [
          { senderID: senderID, receiverID: receiverID },
          { senderID: receiverID, receiverID: senderID },
        ],
      });
      if (existingConnectionRequest) {
        //use return otherwise code will go ahead and even connection is exist it will save in DB
        return res
          .status(400)
          .send({ message: "Connection request already sent" });
      }

      //for saving create new instance
      const connectionRequest = new ConnectionRequest({
        senderID,
        receiverID,
        status,
      });

      //save connection request
      //refer pre middleware in model
      const connectionData = await connectionRequest.save();

      //send response in JSON format
      res.json({
        message: "Connection request sent successfully",
        connectionData,
      });
    } catch (err) {
      res
        .status(400)
        .send("Error while sending connection request" + err.message);
    }
  },
);

//Review Connections API
requestRouter.post(
  "/request/review/:status/:requestID",
  userAuth,
  async (req, res) => {
    try {
      const loggedInUser = req.user;

      //validating status
      //1]retrieve status
      const { status, requestID } = req.params;
      const allowedStatus = ["accepted", "rejected"];

      if (!allowedStatus.includes(status)) {
        return res.status(400).json({
          message: "Invalid status type : " + status,
        });
      }

      //validations for requestID and status should be interested
      const connectionRequest = await ConnectionRequest.findOne({
        _id: requestID,
        receiverID: loggedInUser._id,
        status: "interested",
      });
      if (!connectionRequest) {
        return res.status(404).json({
          message: "Connection Request not found",
        });
      }

      //if all above validations works(positive) then save in DB
      connectionRequest.status = status;

      const data = await connectionRequest.save();

      res.json({message:"connection request "+ status, data})
      
    } catch (err) {
      res.status(400).send("ERROR" + err.message);
    }
  },
);
module.exports = { requestRouter };
