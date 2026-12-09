
const User = require("../models/User");
const Activity = require("../models/Activity");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { logger } = require("../config/logger");

// Generate JWT token
const generateToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing in .env");
  }

  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
};

// Store JWT in HttpOnly cookie
const setTokenCookie = (res, token) => {
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 24 * 60 * 60 * 1000,
    path: "/",
  });
};

const formatUser = (user) => ({
  id: user._id,
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  department: user.department || "General",
  isActive: user.isActive,
  createdAt: user.createdAt,
});

// 1. One-time Admin registration
exports.setupAdmin = async (req, res) => {
  try {
    const { name, email, password, setupKey, department } = req.body;

    if (!name || !email || !password || !setupKey) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    if (setupKey !== process.env.ADMIN_SETUP_KEY) {
      return res.status(403).json({
        success: false,
        message: "Invalid Admin setup key",
      });
    }

    const existingAdmin = await User.findOne({ role: "admin" });

    if (existingAdmin) {
      return res.status(403).json({
        success: false,
        message: "Admin account has already been created",
      });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "admin",
      department: department || "Administration",
    });

    await Activity.create({
      user: admin._id,
      action: "USER_REGISTERED",
      description: `Administrator ${admin.name} initialized the workspace`,
    });

    // Generate JWT and store it in HttpOnly cookie
    const token = generateToken(admin);
    setTokenCookie(res, token);

    logger.info("Admin account registered", {
      userId: admin._id.toString(),
      email: admin.email,
    });

    res.status(201).json({
      success: true,
      message: "Admin registered successfully",
      token,
      user: formatUser(admin),
    });
  } catch (error) {
    logger.error("setupAdmin failed", { error: error.message });
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 2. Login for Admin, Manager and Employee
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase(),
    });

    if (!user || !user.isActive) {
      logger.warn("Login failed: user not found or inactive", { email });
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      logger.warn("Login failed: incorrect password", { email });
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Generate JWT and store it in HttpOnly cookie
    const token = generateToken(user);
    setTokenCookie(res, token);

    logger.info("User logged in", {
      userId: user._id.toString(),
      role: user.role,
    });

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: formatUser(user),
    });
  } catch (error) {
    logger.error("loginUser failed", { error: error.message });
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 3. Forgot password request
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email address is required",
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "No active account found with that email address",
      });
    }

    res.status(200).json({
      success: true,
      message:
        "Password reset instructions have been queued for your administrator to approve.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 4. Get current authenticated user profile
exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      user: formatUser(user),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 5. Get all users (Admin and Manager)
exports.getAllUsers = async (req, res) => {
  try {
    const filter = {};

    if (req.query.role) {
      filter.role = req.query.role.toLowerCase();
    }

    const users = await User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      users: users.map(formatUser),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 6. Admin creates Manager and Employee accounts
exports.createUser = async (req, res) => {
  try {
    const { name, email, password, role, department, isActive } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email, password, and role",
      });
    }

    const normalizedRole = role.toLowerCase();

    if (!["manager", "employee"].includes(normalizedRole)) {
      return res.status(400).json({
        success: false,
        message: "Only Manager and Employee accounts can be created",
      });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role: normalizedRole,
      department: department || "General",
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    await Activity.create({
      user: req.user.id,
      action: "USER_REGISTERED",
      description: `Added ${newUser.name} as ${newUser.role} (${newUser.department})`,
    });

    logger.info("Admin created new user", {
      createdBy: req.user.id,
      newUserId: newUser._id.toString(),
      role: newUser.role,
    });

    res.status(201).json({
      success: true,
      message: `${normalizedRole} account created successfully`,
      user: formatUser(newUser),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 7. Admin updates user account
exports.updateUser = async (req, res) => {
  try {
    const { name, email, role, department, isActive, password } = req.body;

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (email && email.toLowerCase() !== user.email) {
      const duplicate = await User.findOne({ email: email.toLowerCase() });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "Email already registered to another user",
        });
      }

      user.email = email.toLowerCase();
    }

    if (name) user.name = name;
    if (department !== undefined) user.department = department;
    if (isActive !== undefined) user.isActive = Boolean(isActive);

    if (role) {
      const normalizedRole = role.toLowerCase();

      if (!["admin", "manager", "employee"].includes(normalizedRole)) {
        return res.status(400).json({
          success: false,
          message: "Invalid role specified",
        });
      }

      user.role = normalizedRole;
    }

    if (password && password.length >= 8) {
      user.password = await bcrypt.hash(password, 10);
    }

    await user.save();

    await Activity.create({
      user: req.user.id,
      action: "USER_UPDATED",
      description: `Updated team member ${user.name}`,
    });

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      user: formatUser(user),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 8. Admin deletes user account
exports.deleteUser = async (req, res) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own account",
      });
    }

    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await Activity.create({
      user: req.user.id,
      action: "USER_DELETED",
      description: `Removed team member ${user.name}`,
    });

    res.status(200).json({
      success: true,
      message: "User removed successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// 9. Logout user
exports.logoutUser = async (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    logger.error("Logout failed", { error: error.message });
    return res.status(500).json({
      success: false,
      message: "Unable to log out",
    });
  }
};