const express = require('express');
const mongoose = require('mongoose');
const Chat = require('../models/Chat');
const User = require('../models/User');
const adminController = require('../controllers/adminController');
const { bookValidator } = require('../middlewares/bookMiddleware');
const { checkUser, requireAuth, adminArea } = require('../middlewares/authMiddleware');
const BorrowHistory = require('../models/BorrowHistory');
const { populate } = require('../models/Book');

const router = express.Router();

// ✅ Admin Dashboard
router.get('/', adminController.admin_dashboard);


// ✅ Manage Books
router.get('/book/add', adminController.add_book_view);
router.get('/book/detail/:id', adminController.detail_book);
router.post('/book', checkUser, bookValidator, adminController.add_book);
router.get('/book/update/:id', adminController.update_book_view);
router.put('/book', checkUser, bookValidator, adminController.update_book);
router.delete('/book', adminController.delete_book);
router.get('/book/:page?', adminController.books);

// ✅ View Orders
router.get('/orders', adminController.view_orders);

// ✅ Fetch users who sent messages about a book (Exclude Logged-in User)
router.get('/messages/:bookId', requireAuth, async (req, res) => {
    try {
        const { bookId } = req.params;
        const loggedInUserId = req.user._id.toString();

        if (!mongoose.Types.ObjectId.isValid(bookId)) {
            return res.status(400).json({ error: "Invalid book ID format" });
        }

        const bookObjectId = new mongoose.Types.ObjectId(bookId);

        const users = await Chat.aggregate([
            { 
                $match: { 
                    bookId: bookObjectId, 
                    receiverId: new mongoose.Types.ObjectId(loggedInUserId)
                } 
            },
            { 
                $group: { 
                    _id: "$senderId", 
                    lastMessage: { $last: "$message" } 
                } 
            },
            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "user"
                }
            },
            { $unwind: "$user" },
            { 
                $project: { 
                    _id: 1, 
                    userId: { $toString: "$user._id" },
                    userName: "$user.name", 
                    lastMessage: 1 
                } 
            }
        ]);

        res.status(200).json(users);
    } catch (err) {
        console.error("Error fetching users:", err);
        res.status(500).json({ error: "Failed to fetch users" });
    }
});

// ✅ Fetch chat between admin & user
router.get('/chat/:bookId/:userId', requireAuth, async (req, res) => {
    try {
        const { bookId, userId } = req.params;
        const bookObjectId = new mongoose.Types.ObjectId(bookId);
        const userObjectId = new mongoose.Types.ObjectId(userId);
        const adminObjectId = new mongoose.Types.ObjectId(req.user._id);

        const messages = await Chat.find({
            bookId: bookObjectId,
            $or: [
                { senderId: userObjectId, receiverId: adminObjectId },
                { senderId: adminObjectId, receiverId: userObjectId }
            ]
        }).sort({ timestamp: 1 });

        const user = await User.findById(userId);
        res.render('admin/book-chat', { messages, user, bookId });
    } catch (err) {
        console.error("Error fetching chat messages:", err);
        res.status(500).json({ error: "Failed to load chat" });
    }
});

// ✅ Send chat message (Admin reply)
router.post('/chat', requireAuth, async (req, res) => {
    try {
        const { receiverId, bookId, message } = req.body;
        const senderId = req.user._id;

        if (!message.trim()) {
            return res.status(400).json({ error: "Message cannot be empty" });
        }

        const newChat = new Chat({ senderId, receiverId, bookId, message });
        await newChat.save();

        res.status(201).json(newChat);
    } catch (err) {
        console.error("Error sending message:", err);
        res.status(500).json({ error: "Failed to send message" });
    }
});


router.get('/view-users', adminArea, async (req, res) => {
    try {
      const users = await User.find({ role:0 }).select('name email profilePicturePath created_at');
      users.forEach(user => {
            if (!user.profile_picture) {
                user.profile_picture = 'default_user.svg';
            }
        });
      res.render('admin/view-users', { users });
    } catch (err) {
      console.log(err);
      res.redirect('/admin');
    }
  });


router.get('/view_order_history',adminArea, async (req, res) => {
    try{
        const orders = await BorrowHistory.find()
            .populate('borrowed_by', 'name email')
            .populate({
                path: 'borrowed_book',
                select: 'title userId',
                populate: { path: 'userId', select: 'name email'}
            })
            .sort({ borrow_date: -1 });
        res.render('admin/order-history',{ orders });
    } catch (err) {
        console.log(err);
        res.redirect('/admin')
    }
});

module.exports = router;
