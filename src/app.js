const express = require("express");

const connectDB = require("./config/database");
const User = require("./models/user");
const app = express();
const bcrypt = require("bcrypt");
const { validateSignUpData } = require("./utils/validations");
// const { hashPassword } = require("./utils/validations");

app.use(express.json());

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

    const { firstName, lastName, email, password, gender, age, skills } = req.body;

    //Password Encryption
    const hashedPassword = await bcrypt.hash(password, 10);

    const userObj = new User({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      gender,
      age,
      skills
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

    if (!isPasswordValid) {
      throw new Error("Invalid Credentials");
    }
    else {
        res.status(200).send("Login successful");
    }


    res.send("Login successful");
  } catch (err) {
    res.status(400).send("Error while logging in" + err.message);
  }
});


//Reading/getting all users from database
app.get("/feeds", async (req, res) => {
  try {
    const users = await User.find();
    if (users.length === 0) {
      return res.status(404).send("No users found");
    } else {
      res.send(users);
    }
  } catch (err) {
    res.status(400).send("Error while getting users" + err.message);
  }
});

//getting user by EmailID
app.get("/users", async (req, res) => {
  const emailID = req.body.email;

  try {
    const user = await User.find({ email: emailID });
    if (user.length === 0) {
      return res.status(404).send("No user found with this email");
    } else {
      res.send(user);
    }
  } catch (err) {
    res.status(400).send("Error while getting user" + err.message);
  }
});

//delete user by ID
app.delete("/delete", async (req, res) => {
  const userID = req.body.userID;
  try {
    // const user = await User.findByIdAndDelete(userID);
    const user = await User.findOneAndDelete({ _id: userID });
    if (!user) {
      return res.status(404).send("No user found with this ID");
    } else {
      res.send("User deleted successfully");
    }
  } catch (err) {
    res.status(400).send("Error while deleting user" + err.message);
  }
});

//update user by ID
app.patch("/update/:userId", async (req, res) => {
  const userId = req.params?.userId;
  const userData = req.body;

  // Fields allowed to update
  // Extract only allowed fields from request body
  // const userData = {};

  try {
    const ALLOWED_UPDATES = ["skills", "password"];

    const isUpdateAllowed = Object.keys(userData).every((key) =>
      ALLOWED_UPDATES.includes(key),
    );

    if (!isUpdateAllowed) {
      throw new Error("Updates not allowed for the provided fields");
    }

    // Update the user with the provided data
    // const user = await User.findByIdAndUpdate({_id:userId}, userData,{runValidators:true, new: true});
    const user = await User.findByIdAndUpdate({ _id: userId }, userData, {
      runValidators: true,
    });

    if (userData.skills.length > 5) {
      throw new Error("Skills cannot be more than 5");
    }

    if (!user) {
      return res.status(404).send("No user found with this ID");
    } else {
      res.send("User updated successfully");
    }
  } catch (err) {
    res.status(400).send("Error while updating user" + err.message);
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
