const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    saveMessage,
    getSavedItems,
    deleteSavedItem,
    updateSavedItem
} = require("../controllers/savedItemController");

// Save a chat message
router.post("/message/:messageId", protect, saveMessage);

// Get saved items
router.get("/", protect, getSavedItems);

// Update a saved item
router.put("/:itemId", protect, updateSavedItem);

// Delete a saved item
router.delete("/:itemId", protect, deleteSavedItem);

module.exports = router;
