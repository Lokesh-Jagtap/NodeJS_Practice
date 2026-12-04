const mongoose = require('mongoose');

const connectDB = async () => {
    await mongoose.connect("mongodb+srv://lokeshjagtap88_db_user:Y0p9BmWfUAl17V5k@nodejs-practice.ysbar9t.mongodb.net/devTinder")
}

module.exports = connectDB;
