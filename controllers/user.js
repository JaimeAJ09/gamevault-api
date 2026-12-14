import bcrypt from "bcryptjs";
import User from "../models/user.js";
import { generateToken } from "../utils/jwt.js";
import mongoose from "mongoose";
import {
    uploadToCloudinary,
    deleteFromCloudinary
} from "../middlewares/upload.js";
import Game from "../models/game.js";

//Registro
export const register = async (req, res) => {
    let uploadedImage = null;
    let userCreated = false;

    try {
        const { username, email, password } = req.body || {};

        if (
            typeof username !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !username.trim() ||
            !email.trim()
        ) {
            return res.status(400).json({
                message: "Username, email and password are required"
            });
        }

        const normalizedUsername = username.trim();
        const normalizedEmail = email.trim().toLowerCase();

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                message: "Invalid email format"
            });
        }

        if (
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                message: "Password must have at least 8 characters and a maximum of 72 bytes"
            });
        }

        const existingUser = await User.findOne({
            $or: [
                { username: normalizedUsername },
                { email: normalizedEmail }
            ]
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Username or email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        if (req.file) {
            try {
                uploadedImage = await uploadToCloudinary(req.file.buffer);
            } catch (uploadError) {
                const status =
                    uploadError?.http_code ||
                    uploadError?.error?.http_code;

                if (Number(status) === 400) {
                    return res.status(400).json({
                        message: "Invalid or unsupported image"
                    });
                }

                console.error("Error uploading image to Cloudinary");

                return res.status(502).json({
                    message: "Error uploading image"
                });
            }
        }

        const newUser = await User.create({
            username: normalizedUsername,
            email: normalizedEmail,
            password: hashedPassword,
            role: "user",
            image: uploadedImage?.secure_url || "",
            imageId: uploadedImage?.public_id || ""
        });

        userCreated = true;

        return res.status(201).json({
            message: "User registered successfully",
            user: {
                _id: newUser._id,
                username: newUser.username,
                email: newUser.email,
                role: newUser.role,
                image: newUser.image,
                favorites: newUser.favorites
            }
        });

    } catch (error) {
        if (uploadedImage?.public_id && !userCreated) {
            try {
                await deleteFromCloudinary(uploadedImage.public_id);
            } catch (cleanupError) {
                console.error("Error cleaning up uploaded image");
            }
        }

        if (error.code === 11000) {
            return res.status(409).json({
                message: "Username or email already exists"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Error registering user"
        });
    }
};

//Login
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                message: "Valid email and password are required"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                message: "Invalid credentials"
            });
        }

        const validPassword = await bcrypt.compare(
            password,
            user.password
        );

        if (!validPassword) {
            return res.status(401).json({
                message: "Invalid credentials"
            });
        }

        const token = generateToken(user._id);

        return res.status(200).json({
            message: "Login successful",
            token,
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                image: user.image,
                favorites: user.favorites
            }
        });
    } catch (error) {
        return res.status(500).json({
            message: "Error logging in"
        });
    }
};

//Obtener todos los usuarios
export const getUsers = async (req, res) => {
    try {
        const users = await User.find().populate("favorites");

        return res.status(200).json(users);
    } catch (error) {
        return res.status(500).json({
            message: "Error getting users"
        });
    }
};

//Obtener perfil propio
export const getMe = async (req, res) => {
    try {
        const user = await User.findById(
            req.user._id
        ).populate("favorites");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json(user);
    } catch (error) {
        return res.status(500).json({
            message: "Error getting profile"
        });
    }
};

//Obtener usuario por ID
export const getUserById = async (req, res) => {
    try {
        const { id } = req.params;

        const user = await User.findById(id)
            .populate("favorites");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json(user);
    } catch (error) {
        return res.status(500).json({
            message: "Error getting user"
        });
    }
};

//Permitir modificar datos usuario
export const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { username, email, password } = req.body;

        const updates = {};

        if (username !== undefined) {
            if (
                typeof username !== "string" ||
                !username.trim()
            ) {
                return res.status(400).json({
                    message: "Invalid username"
                });
            }

            updates.username = username.trim();
        }

        if (email !== undefined) {
            if (
                typeof email !== "string" ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
            ) {
                return res.status(400).json({
                    message: "Invalid email address"
                });
            }

            updates.email = email.trim().toLowerCase();
        }

        if (password !== undefined) {
            if (
                typeof password !== "string" ||
                password.length < 8 ||
                Buffer.byteLength(password, "utf8") > 72
            ) {
                return res.status(400).json({
                    message: "Invalid password"
                });
            }

            updates.password = await bcrypt.hash(password, 10);
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields to update"
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            id,
            { $set: updates },
            {
                returnDocument: "after",
                runValidators: true
            }
        ).select("-password");

        if (!updatedUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json(updatedUser);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Username or email already exists"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Error updating user"
        });
    }
};

//Cambiar rol de usuario (protegida por isAuth e isAdmin)
export const updateUserRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        if (!["user", "admin"].includes(role)) {
            return res.status(400).json({
                message: "Invalid role"
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            id,
            { $set: { role } },
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!updatedUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            message: "User role updated successfully",
            user: updatedUser
        });
    } catch (error) {
        return res.status(500).json({
            message: "Error updating user role"
        });
    }
};

//Eliminar usuario
export const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (user.imageId) {
            const result = await deleteFromCloudinary(user.imageId);

            if (
                result?.result !== "ok" &&
                result?.result !== "not found"
            ) {
                return res.status(502).json({
                    message: "Error deleting user image"
                });
            }
        }

        const deletedUser = await User.findByIdAndDelete(id);

        if (!deletedUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            message: "User deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error deleting user"
        });
    }
};

//Obtener favoritos
export const getFavorites = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .populate("favorites");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json(user.favorites);

    } catch (error) {
        return res.status(500).json({
            message: "Error getting favorites"
        });
    }
};

//Añadir favoritos
export const addFavorites = async (req, res) => {
    try {
        const { gameIds } = req.body || {};

        if (!Array.isArray(gameIds) || gameIds.length === 0) {
            return res.status(400).json({
                message: "A non-empty array of game IDs is required"
            });
        }

        const validIds = gameIds.every(
            id => typeof id === "string" &&
                mongoose.isObjectIdOrHexString(id)
        );

        if (!validIds) {
            return res.status(400).json({
                message: "Invalid game ID"
            });
        }

        const uniqueIds = [
            ...new Set(gameIds.map(id => id.toLowerCase()))
        ];

        const existingGames = await Game.find({
            _id: { $in: uniqueIds }
        }).select("_id");

        if (existingGames.length !== uniqueIds.length) {
            return res.status(404).json({
                message: "One or more games not found"
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
            {
                $addToSet: {
                    favorites: {
                        $each: uniqueIds
                    }
                }
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        ).populate("favorites");

        if (!updatedUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            message: "Favorites updated successfully",
            favorites: updatedUser.favorites
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error adding favorites"
        });
    }
};

//Eliminar favoritos
export const removeFavorite = async (req, res) => {
    try {
        const { gameId } = req.params;

        if (!mongoose.isObjectIdOrHexString(gameId)) {
            return res.status(400).json({
                message: "Invalid game ID"
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
            {
                $pull: {
                    favorites: gameId
                }
            },
            {
                returnDocument: "after"
            }
        ).populate("favorites");

        if (!updatedUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            message: "Favorite removed successfully",
            favorites: updatedUser.favorites
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error removing favorite"
        });
    }
};
