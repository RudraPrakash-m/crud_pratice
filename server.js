require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// ======================
// MongoDB Connection
// ======================

mongoose
    .connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB Connected"))
    .catch((err) => console.log(err));

// ======================
// API KEY Middleware
// ======================

const verifyApiKey = (req, res, next) => {
    const apiKey = req.headers["x-api-key"];

    if (!apiKey) {
        return res.status(401).json({
            success: false,
            message: "API Key Missing",
        });
    }

    if (apiKey !== process.env.API_KEY) {
        return res.status(403).json({
            success: false,
            message: "Invalid API Key",
        });
    }

    next();
};

// ======================
// User Schema
// ======================

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        age: {
            type: Number,
            default: 18,
        },
    },
    {
        timestamps: true,
    }
);

const User = mongoose.model("User", userSchema);

// ======================
// Routes
// ======================

app.get("/", (req, res) => {
    res.json({
        message: "CRUD API Running",
    });
});

// ----------------------
// Get All Users
// ----------------------

app.get("/users", verifyApiKey, async (req, res) => {
    try {
        const users = await User.find();

        res.json({
            success: true,
            data: users,
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
});

// ----------------------
// Get One User
// ----------------------

app.get("/users/:id", verifyApiKey, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User Not Found",
            });
        }

        res.json({
            success: true,
            data: user,
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
});

// ----------------------
// Create User
// ----------------------

app.post("/users", verifyApiKey, async (req, res) => {
    try {
        const { name, email, age } = req.body;

        const exists = await User.findOne({ email });

        if (exists) {
            return res.status(400).json({
                success: false,
                message: "Email already exists",
            });
        }

        const user = await User.create({
            name,
            email,
            age,
        });

        res.status(201).json({
            success: true,
            data: user,
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
});

// ----------------------
// Update User
// ----------------------

app.put("/users/:id", verifyApiKey, async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true,
            }
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User Not Found",
            });
        }

        res.json({
            success: true,
            data: user,
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
});

// ----------------------
// Delete User
// ----------------------

app.delete("/users/:id", verifyApiKey, async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User Not Found",
            });
        }

        res.json({
            success: true,
            message: "User Deleted Successfully",
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
});

// ======================
// Start Server
// ======================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server Running on Port ${PORT}`);
});