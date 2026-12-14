import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        password: {
            type: String,
            required: true,
            select: false
        },
        role: {
            type: String,
            enum: ["user", "admin"],
            default: "user"
        },
        image: {
            type: String,
            default: ""
        },
        imageId: {
            type: String,
            default: ""
        },
        favorites: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Game"
            }
        ]
    },
    {
        timestamps: true,
        collection: "users"
    }
);

const User = mongoose.model("User", userSchema);

export default User;