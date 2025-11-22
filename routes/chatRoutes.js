const express = require('express');
const Chat = require('../models/Chat');
const User = require('../models/User'); // ✅ Ensure User model is imported
const Book = require('../models/Book'); // ✅ Ensure Book model is imported
const { requireAuth } = require('../middlewares/authMiddleware');

const router = express.Router();

// ✅ Fetch chat messages between a user and the book owner
router.get('/:bookId/:receiverId', requireAuth, async (req, res) => {
    try {
        const { bookId, receiverId } = req.params;
        const senderId = req.user._id; // ✅ Get logged-in user ID

        const messages = await Chat.find({
            bookId,
            $or: [
                { senderId, receiverId },
                { senderId: receiverId, receiverId: senderId }
            ]
        }).sort({ timestamp: 1 });

        res.json(messages);
    } catch (err) {
        console.error('Error fetching chat messages:', err);
        res.status(500).json({ error: 'Something went wrong' });
    }
});

// ✅ Send a new chat message
router.post('/', requireAuth, async (req, res) => {
    try {
        const { receiverId, bookId, message } = req.body;
        const senderId = req.user._id; // ✅ Get logged-in user ID

        if (!message.trim()) {
            return res.status(400).json({ error: 'Message cannot be empty' });
        }

        const newChat = new Chat({ senderId, receiverId, bookId, message });
        await newChat.save();

        res.status(201).json(newChat);
    } catch (err) {
        console.error('Error sending message:', err);
        res.status(500).json({ error: 'Failed to send message' });
    }
});

module.exports = router;


