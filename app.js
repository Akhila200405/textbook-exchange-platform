if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config();
}

const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const multer = require('multer');
const methodOverride = require('method-override');
const session = require('express-session');
const flash = require('connect-flash');
const path = require('path');

const indexRoutes = require('./routes/indexRoutes');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const chatRoutes = require('./routes/chatRoutes');
const { adminArea, checkUser } = require('./middlewares/authMiddleware');
const communityChat = require('./routes/chat');


const app = express();

// **SESSION & FLASH Middleware**
app.use(cookieParser('secret'));
app.use(session({
  cookie: { maxAge: 7 * 24 * 60 * 60 * 1000 },
  secret: 'secret',
  resave: false,
  saveUninitialized: false,
}));
app.use(flash());

// **SETUP MULTER (File Upload)**
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === 'cover_image') {
      cb(null, 'public/images');
    } else {
      cb(null, 'public/user_images');
    }
  },
  filename: (req, file, cb) => {
    cb(null, `${file.fieldname}-${Date.now()}-${file.originalname}`);
  }
});

const fileFilter = (req, file, cb) => {
  if (['image/png', 'image/jpg', 'image/jpeg'].includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(null, false);
  }
};

app.use(multer({ storage, fileFilter }).fields([
  { name: 'cover_image', maxCount: 1 },
  { name: 'profile_picture', maxCount: 1 }
]));

// **SET VIEW ENGINE**
app.set('view engine', 'ejs');
app.set('layout', 'layouts/base-layout');
app.use(expressLayouts);

// **STATIC FILES**
app.use('/public', express.static(path.join(__dirname, 'public')));

// **MIDDLEWARES**
app.use(express.json());

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.use(checkUser);  // ✅ Ensures `res.locals.user` is available in all views

// **ROUTES**
app.use('/admin', adminArea, adminRoutes);
app.use('/', authRoutes);
app.use('/', indexRoutes);
app.use('/chat', chatRoutes);
app.use('/community', communityChat);


// **MONGODB CONNECTION & SERVER START**
mongoose.connect(process.env.DB_URL, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => {
  app.listen(process.env.PORT || 3000, () => {
    console.log(`✅ Server running at http://localhost:${process.env.PORT || 3000}`);
  });
}).catch(err => console.log('❌ MongoDB Connection Error:', err));
