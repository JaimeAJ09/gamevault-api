import mongoose from "mongoose";

const gameSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            required: true,
            trim: true
        },
        genre: {
            type: String,
            required: true
        },
        platforms: {
            type: [String],
            required: true
        },
        developer: {
            type: String,
            required: true
        },
        releaseDate: {
            type: Date,
            required: true
        },
        image: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true,
        collection: "games"
    }
);

const Game = mongoose.model("Game", gameSchema);

export default Game;