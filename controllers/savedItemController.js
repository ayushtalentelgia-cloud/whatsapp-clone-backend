const mongoose = require("mongoose");
const Message = require("../models/Message");
const Chat = require("../models/Chat");
const SavedItem = require("../models/SavedItem");

// =========================================
// SAVE MESSAGE
// =========================================

const saveMessage = async (req, res) => {
    try {
        const { messageId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(messageId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid message ID."
            });
        }

        const message = await Message.findById(messageId);

        if (!message || message.deleted) {
            return res.status(404).json({
                success: false,
                message: "Message not found or deleted."
            });
        }

        const chat = await Chat.findOne({
            _id: message.chat,
            users: req.user._id
        });

        if (!chat) {
            return res.status(403).json({
                success: false,
                message: "You do not have access to this chat."
            });
        }

        const existingItem = await SavedItem.findOne({
            user: req.user._id,
            sourceMessage: message._id
        });

        if (existingItem) {
            return res.status(409).json({
                success: false,
                message: "Message is already saved.",
                item: existingItem
            });
        }

        let itemType = "message";

        if (message.type !== "text") {
            itemType = message.type;
        }

        const savedItem = await SavedItem.create({
            user: req.user._id,
            sourceMessage: message._id,
            sourceChat: message.chat,
            itemType,
            title: message.fileName || "",
            content: message.content || "",
            fileUrl: message.fileUrl || "",
            fileName: message.fileName || "",
            folder: "General"
        });

        return res.status(201).json({
            success: true,
            message: "Message saved to VibeVault.",
            item: savedItem
        });

    } catch (error) {
        console.error("VibeVault Save Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to save message."
        });
    }
};

// =========================================
// GET SAVED ITEMS
// =========================================

const getSavedItems = async (req, res) => {
    try {
        const { folder, itemType, search } = req.query;

        const filter = {
            user: req.user._id
        };

        if (folder) {
            filter.folder = folder;
        }

        if (itemType) {
            filter.itemType = itemType;
        }

        if (search) {
            const safeSearch = search.trim().slice(0, 100);

            if (safeSearch) {
                const escapedSearch = safeSearch.replace(
                    /[.*+?^${}()|[\]\\]/g,
                    "\\$&"
                );

                filter.$or = [
                    { title: { $regex: escapedSearch, $options: "i" } },
                    { content: { $regex: escapedSearch, $options: "i" } },
                    { fileName: { $regex: escapedSearch, $options: "i" } }
                ];
            }
        }

        const items = await SavedItem.find(filter)
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: items.length,
            items
        });

    } catch (error) {
        console.error("VibeVault Fetch Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch saved items."
        });
    }
};

// =========================================
// UPDATE SAVED ITEM
// =========================================

const updateSavedItem = async (req, res) => {
    try {
        const { itemId } = req.params;
        const { title, folder } = req.body;

        if (!mongoose.Types.ObjectId.isValid(itemId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid saved item ID."
            });
        }

        if (title === undefined && folder === undefined) {
            return res.status(400).json({
                success: false,
                message: "Provide a title or folder to update."
            });
        }

        const updates = {};

        if (title !== undefined) {
            if (typeof title !== "string" || title.length > 200) {
                return res.status(400).json({
                    success: false,
                    message: "Title must be a string of maximum 200 characters."
                });
            }

            updates.title = title.trim();
        }

        if (folder !== undefined) {
            if (
                typeof folder !== "string" ||
                !folder.trim() ||
                folder.trim().length > 100
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Folder must be between 1 and 100 characters."
                });
            }

            updates.folder = folder.trim();
        }

        const item = await SavedItem.findOneAndUpdate(
            {
                _id: itemId,
                user: req.user._id
            },
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Saved item not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Saved item updated.",
            item
        });

    } catch (error) {
        console.error("VibeVault Update Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update saved item."
        });
    }
};

// =========================================
// DELETE SAVED ITEM
// =========================================

const deleteSavedItem = async (req, res) => {
    try {
        const { itemId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(itemId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid saved item ID."
            });
        }

        const item = await SavedItem.findOneAndDelete({
            _id: itemId,
            user: req.user._id
        });

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Saved item not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Saved item removed from VibeVault."
        });

    } catch (error) {
        console.error("VibeVault Delete Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete saved item."
        });
    }
};

module.exports = {
    saveMessage,
    getSavedItems,
    updateSavedItem,
    deleteSavedItem
};
