const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const connectionRequestSchema = new mongoose.Schema(
  {
    //From userID
    senderID: {
      //Here type of UserID will be as follow.
      type: mongoose.Schema.Types.ObjectId,
      //Reference (relationship) between this schema(collection) and User schema(collection)
      ref: "User",
      required: true,
    },
    //To userID
    receiverID: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      //   enum: ["accepted", "rejected", "ignored", "interested", "pending"],
      enum: {
        values: ["accepted", "rejected", "ignored", "interested", "pending"],
        message: `{VALUE} is incorrect status`,
      },
      //   default: "pending",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);
//using indexes make API faster
connectionRequestSchema.index({senderID:1, receiverID:1});

//pre is like a middleware, call every time connection request will be saved
//always write normal function for schema method
connectionRequestSchema.pre("save", function (next) {
  const connectionRequest = this;

  //check for senderID and receiverID are same
  //cannot directly validate because type is object id
  if (connectionRequest.senderID.equals(connectionRequest.receiverID)) {
    throw new Error("Cannot send request to yourself");
  }
  //always call next(), otherwise further(next) functions will not work
//   next();
});

module.exports = mongoose.model("ConnectionRequest", connectionRequestSchema);
