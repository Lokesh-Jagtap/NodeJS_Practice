const express = require("express");

const connectDB = require("./config/database");
const User = require("./models/user");
const app = express();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
const { validateSignUpData } = require("./utils/validations");
// const { hashPassword } = require("./utils/validations");
const {userAuth} = require("./middleware/auth");


app.use(express.json());
app.use(cookieParser());

app.post("/signup", async (req, res) => {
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

    const { firstName, lastName, email, password, gender, age, skills } =
      req.body;

    //Password Encryption
    const hashedPassword = await bcrypt.hash(password, 10);

    const userObj = new User({
      firstName,
      lastName,
      email,
      password: hashedPassword,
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
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      throw new Error("Invalid Credentials");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (isPasswordValid) {
      //Create a JWT
      const token = await jwt.sign({ _id: user._id }, "secretPrivateKey", {
        expiresIn: "1h",
      });
    //   console.log("JWT Token: ", token);

      //Add token to cookie and send back response to user
      res.cookie("Token", token, {expires: new Date(Date.now() + 8 * 3600000)});

      return res.send("Login successful");
    } else {
      throw new Error("Invalid Credentials");
    }
  } catch (err) {
    res.status(400).send("Error while logging in" + err.message);
  }
});

//Profile API
app.get("/profile",userAuth, async (req, res) => {
  try {
    const user = req.user;

    // console.log("User from profile API: ", user);
     res.send(user);
  }
  catch (err) {
    return res.status(400).send("Error while reading cookies" + err.message);
  }
});

//Send Connection Request API
app.post("/sendConnectionRequest", userAuth, async (req, res) => {
  try {
    const user = req.user;
    console.log(user.firstName + " is sending a connection request");

    res.send(user.firstName + " is sending a connection request");
  } catch (err) {
    res.status(400).send("Error while sending connection request" + err.message);
  }
});

connectDB()
  .then(() => {
    console.log("Database connected successfully");
    app.listen(3000, () => {
      console.log("Server is running on port 3000");
    });
  })
  .catch((err) => {
    console.log("Error while connecting to database", err);
  });
