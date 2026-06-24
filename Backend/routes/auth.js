import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "sigma-gpt-secret-key-2026";

router.post("/register", async(req, res) => {
    const { username, email, password } = req.body;

    if(!username || !email || !password) {
        return res.status(400).json({ error: "All fields are required." });
    }

    try {
        const existingUser = await User.findOne({ $or: [{ email }, { username }] });
        if(existingUser) {
            return res.status(400).json({ error: "Username or email already exists." });
        }

        const user = new User({ username, email, password });
        await user.save();

        const token = jwt.sign(
            { id: user._id, username: user.username, role: user.role },
            JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.status(201).json({
            token,
            user: { id: user._id, username: user.username, email: user.email, role: user.role }
        });
    } catch(err) {
        console.log(err);
        res.status(500).json({ error: "Registration failed." });
    }
});

router.post("/login", async(req, res) => {
    const { email, password } = req.body;

    if(!email || !password) {
        return res.status(400).json({ error: "Email and password are required." });
    }

    try {
        const user = await User.findOne({ email });
        if(!user) {
            return res.status(401).json({ error: "Invalid email or password." });
        }

        const isMatch = await user.comparePassword(password);
        if(!isMatch) {
            return res.status(401).json({ error: "Invalid email or password." });
        }

        const token = jwt.sign(
            { id: user._id, username: user.username, role: user.role },
            JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.json({
            token,
            user: { id: user._id, username: user.username, email: user.email, role: user.role }
        });
    } catch(err) {
        console.log(err);
        res.status(500).json({ error: "Login failed." });
    }
});

router.get("/me", authenticate, async(req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");
        if(!user) return res.status(404).json({ error: "User not found." });
        res.json({ user });
    } catch(err) {
        res.status(500).json({ error: "Failed to fetch user." });
    }
});

export default router;
