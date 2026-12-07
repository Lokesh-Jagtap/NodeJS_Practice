const validator = require("validator");

// const bcrypt = require("bcrypt");

const validateSignUpData = (req) => {
  const { firstName, lastName, email, password } = req.body;

  if (!firstName || !lastName) {
    throw new Error("First name and last name are required");
  } else if (firstName.length < 4 || firstName.length > 50) {
    throw new Error("First name must be between 4 and 50 characters");
  } else if (!validator.isEmail(email)) {
    throw new Error("Invalid E-Mail ID");
  } else if (!validator.isStrongPassword(password)) {
    throw new Error("Enter Strong Password");
  }
};

// const hashPassword = (password) => {
//   const saltRounds = 10;
//   return bcrypt.hash(password, saltRounds);
// };


module.exports = {
  validateSignUpData,
  //   hashPassword,
};
