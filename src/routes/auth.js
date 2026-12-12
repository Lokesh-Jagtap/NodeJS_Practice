const express = require("express");
const authRouter = express.Router();
const User = require("../models/user");
const bcrypt = require("bcrypt");
const { validateSignUpData } = require("../utils/validations");

//Signup API
authRouter.post("/signup", async (req, res) => {
  //-----------------------------------------------------------------------
  //Creating new instance of user model and saving it to database
  //create data dynamically from request body
  //     const userObj = new User({
  //         firstName:"Lokesh",
  //         lastName:"Jagtap",
  //         email:"lokesh@g.com",
  //         password:"password123",
  //         age:25,
  //         gender:"Male"
  //     }
  // )
  //-----------------------------------------------------------------------

  try {
    //Validation of Data
    validateSignUpData(req);

    const { firstName, lastName, email, password, photoUrl, gender, age, skills } =
      req.body;

    //Password Encryption
    const hashedPassword = await bcrypt.hash(password, 10);

    const userObj = new User({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      photoUrl,
      gender,
      age,
      skills,
    });

    //API level validation for skills length
    // const { skills } = req.body;

    // if (skills.length > 5) {
    //   throw new Error("Skills cannot be more than 5");
    // }

    await userObj.save();
    res.send("User created successfully");
  } catch (err) {
    res.status(400).send("ERROR :" + err.message);
  }
});

//login API
authRouter.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      throw new Error("Invalid Credentials");
    }

    const isPasswordValid = await user.validatePassword(password);

    if (isPasswordValid) {
      //Create a JWT
      const token = await user.getJWT();

      //   console.log("JWT Token: ", token);

      //Add token to cookie and send back response to user
      res.cookie("Token", token, {
        expires: new Date(Date.now() + 8 * 3600000),
      });

      return res.json(user);
    } else {
      throw new Error("Invalid Credentials");
    }
  } catch (err) {
    res.status(400).send(err.message);
  }
});

//logout API
authRouter.post("/logout", async (req, res) => {
  try {
    res.clearCookie("Token");
    return res.send("Logout successful");
  } catch (err) {
    res.status(400).send("Error while logging out" + err.message);
  }
});

module.exports = { authRouter };
