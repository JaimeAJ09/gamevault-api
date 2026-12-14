import mongoose from "mongoose";
import Game from "../models/game.js";
import User from "../models/user.js";

export const getGames = async (req, res) => {
    try {
        const games = await Game.find();

        return res.status(200).json(games);
    } catch (error) {
        return res.status(500).json({
            message: "Error getting games"
        });
    }
};

export const getGameById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                message: "Invalid game ID"
            });
        }

        const game = await Game.findById(id);

        if (!game) {
            return res.status(404).json({
                message: "Game not found"
            });
        }

        return res.status(200).json(game);
    } catch (error) {
        return res.status(500).json({
            message: "Error getting game"
        });
    }
};

export const createGame = async (req, res) => {
    try {
        const {
            title,
            description,
            genre,
            platforms,
            developer,
            releaseDate,
            image
        } = req.body;

        const newGame = await Game.create({
            title,
            description,
            genre,
            platforms,
            developer,
            releaseDate,
            image
        });

        return res.status(201).json(newGame);
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Error creating game"
        });
    }
};

export const updateGame = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                message: "Invalid game ID"
            });
        }

        const allowedFields = [
            "title",
            "description",
            "genre",
            "platforms",
            "developer",
            "releaseDate",
            "image"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (Object.hasOwn(req.body, field)) {
                updates[field] = req.body[field];
            }
        }

        const updatedGame = await Game.findByIdAndUpdate(
            id,
            { $set: updates },
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!updatedGame) {
            return res.status(404).json({
                message: "Game not found"
            });
        }

        return res.status(200).json(updatedGame);
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Error updating game"
        });
    }
};

export const deleteGame = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                message: "Invalid game ID"
            });
        }

        const deletedGame = await Game.findByIdAndDelete(id);

        if (!deletedGame) {
            return res.status(404).json({
                message: "Game not found"
            });
        }

        await User.updateMany(
            { favorites: id },
            { $pull: { favorites: id } }
        );

        return res.status(200).json({
            message: "Game deleted successfully"
        });
    } catch (error) {
        return res.status(500).json({
            message: "Error deleting game"
        });
    }
};