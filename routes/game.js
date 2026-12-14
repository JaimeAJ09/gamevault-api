import express from "express";

import {
    getGames,
    getGameById,
    createGame,
    updateGame,
    deleteGame
} from "../controllers/game.js";

import { isAuth, isAdmin } from "../middlewares/auth.js";

const gameRouter = express.Router();

gameRouter.get("/", getGames);
gameRouter.get("/:id", getGameById);

gameRouter.post("/", isAuth, isAdmin, createGame);
gameRouter.put("/:id", isAuth, isAdmin, updateGame);
gameRouter.delete("/:id", isAuth, isAdmin, deleteGame);

export default gameRouter;