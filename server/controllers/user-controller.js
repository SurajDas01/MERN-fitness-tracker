const { User } = require("../models");
const { signToken } = require("../utils/auth");

module.exports = {
  // Get a single user by ID or username
  async getSingleUser({ user = null, params }, res) {
    try {
      const foundUser = await User.findOne({
        $or: [
          { _id: user ? user._id : params.id },
          { username: params.username }
        ],
      })
        .select("-__v -password") // don’t expose password hash
        .populate("cardio")
        .populate("resistance");

      if (!foundUser) {
        return res.status(404).json({ message: "User not found" });
      }

      return res.json(foundUser);
    } catch (err) {
      console.error("Error in getSingleUser:", err);
      return res.status(500).json({ message: "Server error", error: err.message });
    }
  },

  // Create a user (signup), sign a token, and send it back
  async createUser({ body }, res) {
    try {
      console.log("Signup attempt with body:", body);

      const user = await User.create(body);
      if (!user) {
        return res.status(400).json({ message: "User creation failed" });
      }

      const token = signToken(user);
      return res.json({ token, user });
    } catch (err) {
      console.error("Error in createUser:", err);
      return res.status(500).json({ message: "Server error during signup", error: err.message });
    }
  },

  // Login a user, sign a token, and send it back
  async login({ body }, res) {
    try {
      const user = await User.findOne({
        $or: [{ username: body.username }, { email: body.email }],
      });

      if (!user) {
        return res.status(400).json({ message: "User not found" });
      }

      const correctPw = await user.isCorrectPassword(body.password);
      if (!correctPw) {
        return res.status(400).json({ message: "Incorrect password" });
      }

      const token = signToken(user);
      return res.json({ token, user });
    } catch (err) {
      console.error("Error in login:", err);
      return res.status(500).json({ message: "Server error during login", error: err.message });
    }
  },
};
