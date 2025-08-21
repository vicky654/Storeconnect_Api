import { Router } from "express";
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import authMiddleware from "../middleware/authMiddleware.js";


const router = Router();

// 📌 Register
router.post("/register", async (req, res) => {
  const { name, email, password, role, phone } = req.body;

  if ((!email && !phone) || !password || !name)
    return res.status(400).json({ error: "Please fill all fields" });

  try {
    // Support registration by email or phone
    if (email) {
      const existingUser = await User.findOne({ email });
      if (existingUser)
        return res.status(400).json({ error: "Email already exists" });
    }
    if (phone) {
      const existingUser = await User.findOne({ phone });
      if (existingUser)
        return res.status(400).json({ error: "Phone already exists" });
    }

    // Save plain password — schema should hash
    const user = await User.create({
      name,
      email,
      phone,
      password,
      role: role || "customer",
    });

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) throw new Error("JWT_SECRET is not set");

    const token = jwt.sign({ id: user._id, role: user.role }, jwtSecret, {
      expiresIn: "7d",
    });

    res.status(201).json({
      message: "User created",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
      token,
    });
  } catch (err:any) {
    // Unique constraint error (e.g. duplicate email)
    if (err.code === 11000) {
      return res.status(400).json({ error: "User already exists" });
    }
    console.error("Register error:", err);
    const errorMessage = typeof err === "object" && err !== null && "message" in err ? (err as { message?: string }).message : undefined;
    res.status(500).json({ error: errorMessage || "Server error" });
  }
});

// 📌 Login (Email/Phone)
router.post("/login", async (req, res) => {
  const { email, phone, password } = req.body;

  if ((!email && !phone) || !password)
    return res.status(400).json({ error: "Fill all fields" });

  try {
    const user = await User.findOne(
      email ? { email } : { phone }
    );
    if (!user) return res.status(400).json({ error: "User not found" });

    const isMatch = await user.matchPassword(password);
    if (!isMatch)
      return res.status(400).json({ error: "Invalid credentials" });

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) throw new Error("JWT_SECRET is not set");

    const token = jwt.sign({ id: user._id, role: user.role }, jwtSecret, {
      expiresIn: "7d",
    });

    res.status(200).json({
      message: "Login successful",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
      token,
    });
  } catch (err) {
    console.error("Login error:", err);
    const errorMessage = typeof err === "object" && err !== null && "message" in err ? (err as { message?: string }).message : undefined;
    res.status(500).json({ error: errorMessage || "Server error" });
  }
});

// 📌 Verify OTP (Pseudo/mock version; in production, interface with SMS gateway)
router.post("/verify-otp", async (req, res) => {
  const { phone, otp } = req.body;
  // You'd actually check OTP code from a database or cache (e.g. Redis)
  if (!phone || !otp)
    return res.status(400).json({ error: "Phone & OTP required" });

  // Demo only: accept '123456' as valid OTP
  if (otp !== "123456") {
    return res.status(400).json({ error: "Invalid OTP" });
  }

  const user = await User.findOne({ phone });
  if (!user)
    return res.status(404).json({ error: "User not found" });

  // Issue JWT again on OTP verified login
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) throw new Error("JWT_SECRET is not set");

  const token = jwt.sign({ id: user._id, role: user.role }, jwtSecret, {
    expiresIn: "7d",
  });

  res.status(200).json({
    message: "OTP verified",
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
    token,
  });
});

// 📌 Logout (in stateless JWT, let client delete token)
// Just for completeness, since there’s no server state to clear:
router.post("/logout", authMiddleware, (req, res) => {
  res.status(200).json({ message: "Logout successful" });
});

// 📌 Get Profile
router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById((req as any).user.id).select("-password");
    if (!user)
      return res.status(404).json({ error: "User not found" });
    res.json({ user });
  } catch (err:any) {
    // Unique constraint error (e.g. duplicate email)
    if (err.code === 11000) {
      return res.status(400).json({ error: "User already exists" });
    }
    console.error("Register error:", err);
    const errorMessage = typeof err === "object" && err !== null && "message" in err ? (err as { message?: string }).message : undefined;
    res.status(500).json({ error: errorMessage || "Server error" });
  }
});

export default router;
