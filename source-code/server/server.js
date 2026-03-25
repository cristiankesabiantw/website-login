const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("./UserSchema");

dotenv.config();

const app = express();
const PORT = 9000;

app.use(express.json());
app.use(cors());

mongoose.connect(process.env.MONGO_URI);

const db = mongoose.connection;

db.on("error", (err) => {
  console.log("DB error:", err);
});

db.once("open", () => {
  console.log("Connected to MongoDB");
});

app.get("/", (req, res) => {
  res.send("Server is running");
});

app.post("/createUser", async (req, res) => {
  try {
    const { f_name, l_name, username, password } = req.body;

    const existingUser = await User.findOne({ username });

    if (existingUser) {
      return res.status(400).json({ message: "Username already exists" });
    }

    const newUser = new User({
      f_name,
      l_name,
      username,
      password
    });

    await newUser.save();

    res.json({ message: "Signup successful" });
  } catch (error) {
    res.status(500).json({ message: "Error creating user" });
  }
});

app.get("/getUser", async (req, res) => {
  try {
    const { username, password } = req.query;

    const user = await User.findOne({ username, password });

    if (user) {
      res.json({ success: true, message: "Login successful" });
    } else {
      res.json({ success: false, message: "Login failed" });
    }
  } catch (error) {
    res.status(500).json({ success: false });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});