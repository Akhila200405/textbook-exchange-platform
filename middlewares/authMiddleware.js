const jwt = require('jsonwebtoken')
const User = require('../models/User')
const Cart = require('../models/Cart')

const requireAuth = async (req, res, next) => {
  const token = req.cookies.jwt;

  if (token) {
    jwt.verify(token, process.env.JWT_PRIVATE_KEY, async (err, decodedToken) => {
      if (err) {
        console.log('JWT Verification Error:', err.message);
        return res.redirect('/login');
      } else {
        try {
          const user = await User.findById(decodedToken.id);
          if (!user) {
            console.log('User not found');
            return res.redirect('/login');
          }

          req.user = user; // ✅ Attach user to req.user
          res.locals.user = user; // ✅ Make user available in EJS templates
          console.log('Authenticated User:', req.user);
          next();
        } catch (error) {
          console.error('Error fetching user:', error);
          return res.status(500).json({ error: 'Internal server error' });
        }
      }
    });
  } else {
    console.log('No JWT token found');
    res.locals.user = null;
    res.redirect('/login');
  }
};

const adminArea = async (req, res, next) => {
  const token = req.cookies.jwt

  if(token) {
    jwt.verify(token, process.env.JWT_PRIVATE_KEY, async (err, decodedToken) => {
      if(err) {
        console.log(err.message)
        res.redirect('/')
      } else {
        let user = await User.findById(decodedToken.id)
        if(user.role === 0) {
          next()
        }else if(user.role === 5) {
          next()
        }
        else {
          res.redirect('/')
        }
      }
    })
  } else {
    res.redirect('/')
  }
}

const checkUser = (req, res, next) => {
  const token = req.cookies.jwt

  if(token) {
    jwt.verify(token, process.env.JWT_PRIVATE_KEY, async (err, decodedToken) => {
      if(err) {
        console.log(err.message)
        res.locals.user = null
        next()
      } else {
        let user = await User.findById(decodedToken.id)
        let itemCount = await Cart.find({ user: user.id }).countDocuments()
        res.locals.user = user
        res.locals.itemCount = itemCount
        next()
      }
    })
  } else {
    res.locals.user = null
    next()
  }
}

const checkLogin = (req, res, next) => {
  const token = req.cookies.jwt

  if(token) {
    jwt.verify(token, process.env.JWT_PRIVATE_KEY, (err, decodedToken) => {
      if(err) {
        console.log(err.message)
        next()
      } else {
        res.redirect('/')
      }
    })
  } else {
    next()
  }
}



module.exports = { requireAuth, adminArea, checkUser, checkLogin };