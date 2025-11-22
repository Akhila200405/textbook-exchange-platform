const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middlewares/authMiddleware');

const Message = require('../models/Message');



router.get('/', requireAuth, async (req, res) => {
    try {
      const messages = await Message.find().populate('userId', 'name').sort({ createdAt: 1 });
  
      console.log("Fetched messages:", messages); // Debugging
      console.log("User:", req.user); // Debugging
  
      res.render('chat', { messages, user: req.user });
    } catch (err) {
      console.log(err);
      res.redirect('/');
    }
});

router.post('/msg-send', requireAuth, async (req, res) => {
    try {
        const { message } = req.body;
        if (!message.trim()) return res.redirect('/community'); // Ignore empty messages
    
        const newMessage = new Message({
          userId: req.user._id,
          message
        });
    
        await newMessage.save();
        res.redirect('/community'); // Redirect back to chat page
      } catch (err) {
        console.log(err);
        res.redirect('/');
      }
});


module.exports = router;
