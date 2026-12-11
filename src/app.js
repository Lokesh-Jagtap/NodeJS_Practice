const express = require("express");
const connectDB = require("./config/database");
const app = express();
const cookieParser = require("cookie-parser");
// const { hashPassword } = require("./utils/validations");
const { requestRouter } = require("./routes/requests");
const { authRouter } = require("./routes/auth");
const { profileRouter } = require("./routes/profile");
const userRouter = require("./routes/user");
const cors = require("cors")

app.use(cors(
  /*
    when we are on http cookies aren't getting stored in browser,
    in order to store it we need to add as below
  */
 {
  origin:"http://localhost:5173",
  credentials: true
 }
  ));
app.use(express.json());
app.use(cookieParser());

app.use("/", requestRouter);
app.use("/", authRouter);
app.use("/", profileRouter);
app.use("/", userRouter)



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
