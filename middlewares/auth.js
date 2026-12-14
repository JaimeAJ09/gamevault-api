import User from "../models/user.js";
import { verifyToken } from "../utils/jwt.js";
import mongoose from "mongoose";


//Comprobar si esta autenticado
export const isAuth = async (req, res, next) => {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Authentication required"
        });
    }

    const token = authorization.slice(7).trim();

    let decoded;

    try {
        decoded = verifyToken(token);
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }

    try {
        const user = await User.findById(decoded.id);

        if (!user) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        req.user = user;

        next();
    } catch (error) {
        return res.status(500).json({
            message: "Authentication error"
        });
    }
};

//Comprobar si es admin
export const isAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({
            message: "Administrator permissions required"
        });
    }

    next();
};

//Comprobar si es propietario de la cuenta o admin
export const isOwnerOrAdmin = (req, res, next) => {
    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
        return res.status(400).json({
            message: "Invalid user ID"
        });
    }

    if (!req.user) {
        return res.status(401).json({
            message: "Authentication required"
        });
    }

    if (
        req.user._id.toString() !== id &&
        req.user.role !== "admin"
    ) {
        return res.status(403).json({
            message: "You do not have permission to perform this action"
        });
    }

    next();
};