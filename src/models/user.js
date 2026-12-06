const mongoose = require("mongoose");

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
    },
    password: {
      type: String,
      minLength: 8,
      maxLength: 30,
      required: true,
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
