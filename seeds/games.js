import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Game from "../models/game.js";

dotenv.config();

const games = [
    {
        title: "Red Dead Redemption 2",
        description: "An open-world action-adventure game set in the American Wild West.",
        genre: "Action-adventure",
        platforms: ["PC", "PS4", "Xbox One"],
        developer: "Rockstar Games",
        releaseDate: "2018-10-26"
    },
    {
        title: "Minecraft",
        description: "A sandbox game focused on building, exploration and survival.",
        genre: "Sandbox",
        platforms: ["PC", "PlayStation", "Xbox", "Nintendo Switch", "Mobile"],
        developer: "Mojang Studios",
        releaseDate: "2011-11-18"
    },
    {
        title: "Elden Ring",
        description: "An open-world action role-playing game set in the Lands Between.",
        genre: "Action RPG",
        platforms: ["PC", "PS4", "PS5", "Xbox One", "Xbox Series X/S"],
        developer: "FromSoftware",
        releaseDate: "2022-02-25"
    },
    {
        title: "Grand Theft Auto V",
        description: "An open-world crime adventure set in Los Santos.",
        genre: "Action-adventure",
        platforms: ["PC", "PS3", "PS4", "PS5", "Xbox 360", "Xbox One", "Xbox Series X/S"],
        developer: "Rockstar North",
        releaseDate: "2013-09-17"
    },
    {
        title: "The Witcher 3: Wild Hunt",
        description: "A fantasy role-playing game following the adventures of Geralt of Rivia.",
        genre: "RPG",
        platforms: ["PC", "PS4", "PS5", "Xbox One", "Xbox Series X/S", "Nintendo Switch"],
        developer: "CD Projekt Red",
        releaseDate: "2015-05-19"
    },
    {
        title: "Cyberpunk 2077",
        description: "An open-world role-playing game set in the futuristic Night City.",
        genre: "Action RPG",
        platforms: ["PC", "PS4", "PS5", "Xbox One", "Xbox Series X/S"],
        developer: "CD Projekt Red",
        releaseDate: "2020-12-10"
    },
    {
        title: "God of War",
        description: "An action-adventure game following Kratos and his son Atreus through Norse mythology.",
        genre: "Action-adventure",
        platforms: ["PC", "PS4"],
        developer: "Santa Monica Studio",
        releaseDate: "2018-04-20"
    },
    {
        title: "Hollow Knight",
        description: "A challenging exploration game set in the underground kingdom of Hallownest.",
        genre: "Metroidvania",
        platforms: ["PC", "PS4", "Xbox One", "Nintendo Switch"],
        developer: "Team Cherry",
        releaseDate: "2017-02-24"
    },
    {
        title: "The Last of Us Part II",
        description: "A narrative-driven adventure set in a post-apocalyptic world.",
        genre: "Action-adventure",
        platforms: ["PS4"],
        developer: "Naughty Dog",
        releaseDate: "2020-06-19"
    },
    {
        title: "Ghost of Tsushima",
        description: "An open-world samurai adventure set on Tsushima Island.",
        genre: "Action-adventure",
        platforms: ["PC", "PS4", "PS5"],
        developer: "Sucker Punch Productions",
        releaseDate: "2020-07-17"
    }
];

const seedGames = async () => {
    try {
        await connectDB();

        let inserted = 0;
        let skipped = 0;

        for (const game of games) {
            const existingGame = await Game.findOne({
                title: game.title
            });

            if (existingGame) {
                skipped++;
                continue;
            }

            await Game.create(game);
            inserted++;
        }

        console.log("Game seed completed successfully");
        console.log(`Games inserted: ${inserted}`);
        console.log(`Games already existing: ${skipped}`);

    } catch (error) {
        console.error("Error seeding games:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

seedGames();