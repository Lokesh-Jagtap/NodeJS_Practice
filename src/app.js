const express = require("express");

const connectDB = require("./config/database");
const User = require("./models/user");
const app = express();

app.use(express.json());

app.post("/signup", async (req, res) => {
  //Creating new instance of user model and saving it to database
  //create data dynamically from request body
  const userObj = new User(req.body);
  //     const userObj = new User({
  //         firstName:"Lokesh",
  //         lastName:"Jagtap",
  //         email:"lokesh@g.com",
  //         password:"password123",
  //         age:25,
  //         gender:"Male"
  //     }
  // )
  try {
    await userObj.save();
    res.send("User created successfully");
  } catch (err) {
    res.status(400).send("Error while creating user" + err.message);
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
        if(user.length === 0) {
            return res.status(404).send("No user found with this email");
        }
        else {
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
        if(!user) {
            return res.status(404).send("No user found with this ID");
        }
        else {
            res.send("User deleted successfully");
        }
    } catch (err) {
        res.status(400).send("Error while deleting user" + err.message);
    }
})

//update user by ID
app.patch("/update", async (req, res)=>{
    const userId = req.body.userId;
    const userData = req.body;
    try{
        // const user = await User.findByIdAndUpdate({_id:userId}, userData,{runValidators:true, new: true});
                const user = await User.findByIdAndUpdate({_id:userId}, userData,{runValidators:true})
        if(!user){
            return res.status(404).send("No user found with this ID");
        }
        else{
            res.send("User updated successfully");
        }
    }
    catch(err){
        res.status(400).send("Error while updating user" + err.message);
    }
})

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
