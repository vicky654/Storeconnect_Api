// import { Router } from "express";
// import User from "../models/User.js";
// import jwt from "jsonwebtoken";

// const router = Router();

// // 📌 Register
// router.post("/register", async (req, res) => {
//   const { name, email, password, role } = req.body;
//   console.log("Register request body:", req.body);

//   if (!name || !email || !password)
//     return res.status(400).json({ error: "Please fill all fields" });

//   try {
//     const existingUser = await User.findOne({ email });
//     if (existingUser)
//       return res.status(400).json({ error: "Email already exists" });

//     // 🚀 Save plain password — schema will hash
//     const user = await User.create({
//       name,
//       email,
//       password,
//       role: role || "customer",
//     });

//     const jwtSecret = process.env.JWT_SECRET;
//     if (!jwtSecret) throw new Error("JWT_SECRET is not set");

//     const token = jwt.sign({ id: user._id, role: user.role }, jwtSecret, {
//       expiresIn: "7d",
//     });

//     res.status(201).json({
//       message: "User created",
//       user: {
//         _id: user._id,
//         name: user.name,
//         email: user.email,
//         role: user.role,
//       },
//       token,
//     });
//   } catch (err: any) {
//     if (err.code === 11000)
//       return res.status(400).json({ error: "Email already exists" });
//     console.error("Register error:", err);
//     res.status(500).json({ error: err.message || "Server error" });
//   }
// });

// // 📌 Login
// router.post("/login", async (req, res) => {
//   const { email, password } = req.body;

//   if (!email || !password)
//     return res.status(400).json({ error: "Please fill all fields" });

//   try {
//     const user = await User.findOne({ email });
//     if (!user) return res.status(400).json({ error: "User not found" });

//     // Cast user to the correct type to access matchPassword
//     const isMatch = await (user as any).matchPassword(password); // ✅ use schema method
//     if (!isMatch)
//       return res.status(400).json({ error: "Invalid email or password" });

//     const jwtSecret = process.env.JWT_SECRET;
//     if (!jwtSecret) throw new Error("JWT_SECRET is not set");

//     const token = jwt.sign({ id: user._id, role: user.role }, jwtSecret, {
//       expiresIn: "7d",
//     });

//     res.status(200).json({
//       message: "Login successful",
//       user: {
//         _id: user._id,
//         name: user.name,
//         email: user.email,
//         role: user.role,
//       },
//       token,
//     });
//   } catch (err: any) {
//     console.error("Login error:", err);
//     res
//       .status(500)
//       .json({ error: "Server error", details: err.message || String(err) });
//   }
// });

// export default router;
