import UserModel from '../Models/userModel.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

// Register new users
export const registerUser = async (req, res) => {
  try {
    const { firstname, lastname, email, password, confirmpass } = req.body;

    // Basic validation
    if (!firstname || !lastname || !email || !password || !confirmpass) {
      return res.status(400).json({ message: "All fields are required!" });
    }

    if (password !== confirmpass) {
      return res.status(400).json({ message: "Passwords do not match!" });
    }

    // Check if user already exists
    const oldUser = await UserModel.findOne({ email });
    if (oldUser) {
      return res.status(400).json({ message: "This user already exists!" });
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPass = await bcrypt.hash(password.toString(), salt);

    // Create new user
    const newUser = new UserModel({
      firstname,
      lastname,
      email,
      password: hashedPass,
    });

    const savedUser = await newUser.save();

    // Generate JWT token
    const token = jwt.sign(
      { email: savedUser.email, id: savedUser._id },
      process.env.JWT_KEY,
      { expiresIn: "7d" } // optional: token expires in 7 days
    );

    // Respond with user and token
    res.status(201).json({ user: savedUser, token });
  } catch (error) {
    console.error("🔥 Registration Error:", error);
    res.status(500).json({ message: error.message });
  }
};


import dotenv from "dotenv";
dotenv.config();

const JWT_KEY = process.env.JWT_KEY;

// Login users
export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await UserModel.findOne({ email });

    if (!user) {
      return res.status(404).json("Sorry, please enter the correct email or password!");
    }

    const validity = await bcrypt.compare(password, user.password);

    if (!validity) {
      return res.status(400).json("Sorry, please enter the correct email or password!");
    }

    // ✅ check if JWT_KEY is missing
    if (!JWT_KEY) {
      return res.status(500).json({ message: "Server misconfiguration: JWT_KEY not set" });
    }

    const token = jwt.sign(
      { email: user.email, id: user._id },
      JWT_KEY,
      { expiresIn: "1h" }
    );

    res.status(200).json({ user, token });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: error.message });
  }
};
