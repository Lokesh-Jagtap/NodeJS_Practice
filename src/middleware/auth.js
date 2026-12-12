const jwt = require("jsonwebtoken");
const User = require("../models/user");

const userAuth = async (req, res, next) => {
  try {
    //Read the token from cookie
    const { Token } = req.cookies;

    //Validate the token
    if (!Token) {
      // throw new Error("Token is not valid or Unavailable")
      return res.status(401).send("You are not logged in!");

    }

    //Verify the token
    const decodeObject = await jwt.verify(Token, "secretPrivateKey");

    const { _id } = decodeObject;

    const user = await User.findById(_id);

    if (!user) {
      throw new Error("User not found");
    }

    //Add user to request object
    req.user = user;

    next();
  } catch (err) {
    res.status(401).send("Unauthorized: " + err.message);
  }
};

module.exports = {
  userAuth,
};
