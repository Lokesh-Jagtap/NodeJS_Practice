const express = require("express");

const connectDB = require("./config/database");
const User = require("./models/user");
const app = express();

app.use(express.json());

app.post("/signup",async (req, res)=>{
    //Creating new instance of user model and saving it to database
    //create data dynamically from request body
    const userObj = new User(req.body)
//     const userObj = new User({
//         firstName:"Lokesh",
//         lastName:"Jagtap",
//         email:"lokesh@g.com",
//         password:"password123",
//         age:25,
//         gender:"Male"
//     }
// )
try{
    await userObj.save();
    res.send("User created successfully")
}
catch(err){
    res.status(400).send("Error while creating user" + err.message)
}
});



connectDB().then(() => {
    console.log("Database connected successfully")
    app.listen(3000, ()=>{
    console.log("Server is running on port 3000")
});

}).catch((err) => {
    console.log("Error while connecting to database", err)
})
