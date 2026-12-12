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

const validateProfileEditData = (req) => {
  // const { firstName, lastName, password, gender, age, skills } = req.body;

  //instead req.body use allowed fields to update the profile
  const allowedEditFields = [
    "firstName",
    "lastName",
    "photoUrl",
    "age",
    "gender",
    "skills",
  ];

  const isEditAllowed = Object.keys(req.body).every((field) =>
    allowedEditFields.includes(field),
  );

  return isEditAllowed;

  // Object.keys(req.body).forEach((field) => {
  //   if (!allowedEditFields.includes(field)) {
  //     throw new Error(`Field ${field} is not allowed to be updated`);
  //   }
  // });
};

const validatePasswordChangeData = (req) => {
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    throw new Error("Old password and new password are required");
  }
  if (!validator.isStrongPassword(newPassword)) {
    throw new Error(
      "Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character",
    );
  }
  if (oldPassword === newPassword) {
    throw new Error("New password must be different from old password");
  }
  return true;
};
// const hashPassword = (password) => {
//   const saltRounds = 10;
//   return bcrypt.hash(password, saltRounds);
// };

module.exports = {
  validateSignUpData,
  validateProfileEditData,
  validatePasswordChangeData,
  //   hashPassword,
};
