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
        { senderID: loggedInUser._id, status: "accepted" },
      ],
    })
      .populate("senderID", "firstName lastName")
      .populate("receiverID", "firstName lastName");

    const data = connectionRequests.map((row) => {
      /*
            we need to show user A connection with user B and vise versa.
            but senderID and receiverID are in Object format,
            so we are converting to String format to compare.
        */
      if (row.senderID._id.toString() === loggedInUser._id.toString()) {
        return row.receiverID;
      }
      return row.senderID;
    });

    res.json({ message: "Connection found successfully", data });
  } catch (err) {
    res.status(400).send("ERROR" + err.message);
  }
});

userRouter.get("/feeds", userAuth, async (req, res) => {
    //query parameters are optional, can be passed while testing
  try {
    //get logged in user
    const loggedInUser = req.user;

    /*
        take page no. from api,
        as it's in string format, convert to integer,
        if not get then consider as 1 with or condition
    */
    const page = parseInt(req.query.page) || 1;

    /*
        take limit per page from api,
        as it's in String format, convert to integer,
        if not get then consider as 10 with or condition
    */
    let limit = parseInt(req.query.limit) ||10;
    /* 
        what if user put limit as lakh,
        it will slow down DB,
        so put limit on limit per page.
    */
    limit = limit >= 50 ? 50 : limit;


    //skipping records per page from DB
    const skip = (page-1)*limit;

    //find all connection those are either received or sent
    const connectionRequests = await ConnectionRequest.find({
      $or: [{ senderID: loggedInUser._id }, { receiverID: loggedInUser._id }],
    }).select("senderID receiverID");
    //   .populate("senderID", "firstName lastName")
    //   .populate("receiverID", "firstName lastName");

    //hide users from logged in user whose req already sent or received
    //use DS Set ( it is like an array but having only unique values inside it)
    const hideUsersFromFeed = new Set();
    connectionRequests.forEach((requests) => {
      hideUsersFromFeed.add(requests.senderID.toString());
      hideUsersFromFeed.add(requests.receiverID.toString());
    });

    //show remaining users in feed
    const showUsersInFeed = await User.find({
      $and: [
        { _id: { $nin: Array.from(hideUsersFromFeed) } },
        { _id: { $ne: loggedInUser._id } },
      ],
    })
    //select only fields you want to show
    .select("firstName lastName age skills")
         /*
            mongo functions
            1] skip() =>skipping records from DB per page(as page increase skipping no increase)
            2] limit() =>limit of feeds per page
         */
   .skip(skip).limit(limit)


    res.send(showUsersInFeed);

  } catch (err) {
    res.status(400).send("ERROR : " + err.message);
  }
});
module.exports = userRouter;
