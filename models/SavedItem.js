const mongoose = require("mongoose");

const savedItemSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        sourceMessage: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Message",
            default: null
        },
        sourceChat: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Chat",
            default: null
        },
        itemType: {
            type: String,
            enum: ["message", "file", "image", "video", "audio", "link", "note"],
            required: true
        },
        title: {
            type: String,
            trim: true,
            maxlength: 200,
            default: ""
        },
        content: {
            type: String,
            default: ""
        },
        fileUrl: {
            type: String,
            default: ""
        },
        fileName: {
            type: String,
            default: ""
        },
        url: {
            type: String,
            default: ""
        },
        folder: {
            type: String,
            trim: true,
            maxlength: 100,
            default: "General"
        }
    },
    {
        timestamps: true
    }
);

savedItemSchema.index({ user: 1, createdAt: -1 });
savedItemSchema.index({ user: 1, folder: 1 });

module.exports = mongoose.model("SavedItem", savedItemSchema);
