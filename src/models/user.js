const mongoose = require("mongoose");

const validator = require("validator");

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
      }

    },
    password: {
      type: String,
      minLength: 8,
      maxLength: 30,
      required: true,
      validator(value) {
        if(!validator.isStrongPassword(value)) {
            throw new Error("Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character" + value);
        }
      },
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
      required: true,
    },
    skills: {
      type: [String],
      //use validate function to bypass mongoose behavior of adding empty array
      validate(value){
        if(value.length === 0) {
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

module.exports = mongoose.model("User", userSchema);
