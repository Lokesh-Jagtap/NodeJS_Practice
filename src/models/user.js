const mongoose = require("mongoose");
const validator = require("validator");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken")

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      maxLength: 50,
      required: true,
    },
    lastName: {
      type: String,
      maxLength: 50,
      required: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      required: true,
      unique: true,
      validate(value) {
        if (!validator.isEmail(value)) {
          throw new Error("Invalid email address");
        }
      },
    },
    password: {
      type: String,
      minLength: 8,
      required: true,
      validate(value) {
        if (!validator.isStrongPassword(value)) {
          throw new Error(
            "Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character" +
              value,
          );
        }
      },
    },
    photoUrl:{
      type: String
    },
    age: {
      type: Number,
      min: 18,
      required: true,
    },
    gender: {
      type: String,
      validate(value) {
        if (value !== "Male" && value !== "Female" && value !== "Other") {
          throw new Error("Gender must be Male, Female or Other");
        }
      },
      /*we can also add ENUM here*/
      // enum: {
      //   values: ["Male", "Female", "Others"],
      //   message: `{VALUE} is invalid gender type`
      // },
      required: true,
    },
    skills: {
      type: [String],
      //use validate function to bypass mongoose behavior of adding empty array
      validate(value) {
        if (value.length === 0) {
          throw new Error("Skills cannot be empty");
        }
      },
      //OR add
      //default: undefined,

      required: true,
    },
  },
  {
    timestamps: true,
  },
);

//Helper Mongoose schemas for JWT
//Never use ARROW Function here, It will break things because we are using this keyword here
//this keyword doesn't work in ARROW function
userSchema.methods.getJWT = async function () {
  
  const user=this;

    const token = await jwt.sign({ _id: this._id }, "secretPrivateKey", {
    expiresIn: "1h",
  });

  return token;
};

//Helper Mongoose Schemas for validate password
userSchema.methods.validatePassword = async function(passwordInputByUser) {
    const user=this;
    
    const passwordHash = user.password

    const isPasswordValid = await bcrypt.compare(passwordInputByUser, passwordHash);
    
    return isPasswordValid;
}
module.exports = mongoose.model("User", userSchema);
