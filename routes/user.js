import express from "express";
import {
    register,
    login,
    getUsers,
    getMe,
    getUserById,
    updateUser,
    updateUserRole,
    deleteUser,
    getFavorites,
    addFavorites,
    removeFavorite
} from "../controllers/user.js";
import {
    isAuth,
    isAdmin,
    isOwnerOrAdmin
} from "../middlewares/auth.js";
import { uploadImage } from "../middlewares/upload.js";

const userRouter = express.Router();

// Rutas publicas
userRouter.post("/register", uploadImage, register);
userRouter.post("/login", login);

// Rutas autenticacion usuario
userRouter.get("/me", isAuth, getMe);

userRouter.get("/me/favorites", isAuth, getFavorites);
userRouter.post("/me/favorites", isAuth, addFavorites);
userRouter.delete("/me/favorites/:gameId", isAuth, removeFavorite);

// Rutas admin
userRouter.get("/", isAuth, isAdmin, getUsers);
userRouter.patch("/:id/role", isAuth, isAdmin, updateUserRole);

// Rutas propietario o admin
userRouter.get("/:id", isAuth, isOwnerOrAdmin, getUserById);
userRouter.put("/:id", isAuth, isOwnerOrAdmin, updateUser);
userRouter.delete("/:id", isAuth, isOwnerOrAdmin, deleteUser);

export default userRouter;