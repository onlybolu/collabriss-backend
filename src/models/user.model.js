import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name:{
        type: String,
        required: true
    },
    email:{
        type: String,
        required: true,
        unique: true
    },
    password:{
        type: String,
        required: true
    },
    username:{
        type: String,
        required: true,
        // unique: true
    },
    profilePicture:{
        type: String,
        default: ""
    },
    bio:{
        type: String,
        default: ""
    },
    isverified:{
        type: Boolean,
        default: false
    },
    skills:{
        type: [String],
        default: []
    },
    experience:{
        type: [String],
        default: []
    },
    projects:{
        type: [String],
        default: []
    },
    activateToken:{
        type: String,
        default: ""
    },
    resetPasswordToken:{
        type: String,
        default: ""
    },
    resetPasswordExpires:{
        type: Date
    }
}, {timestamps: true})

export const User = mongoose.models.User || mongoose.model("User", userSchema);