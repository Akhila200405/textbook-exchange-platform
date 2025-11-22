const Book = require('../models/Book')
const BorrowHistory = require('../models/BorrowHistory')
const User = require('../models/User')
const { validationResult } = require('express-validator')
const path = require('path')
const fs = require('fs')


const courses = {
"CSE": {
    "Semester 1": ["Linear Algebra And Calculus", "Engineering Physics", "Engineering Graphics", "Engineering Chemistry", " Engineering Mechanics", "Life Skills","Basics of Civil And Mechanical","Basics of Electrical &Electronics"],
    "Semester 2": ["Vector Calculus,Differential Equation", "Engineering Physics", "Engineering Graphics", "Engineering Chemistry", " Engineering Mechanics", "Professional Communication","Basics of Civil And Mechanical","Basics of Electrical &Electronics","Programming In C"],
    "Semester3":["Discrete Mathematical Structures","Object Oriented Programming In Java","Data Structures","Logic System Design","Sustainable Engineering","Proffessional Ethics","Design ANd Engineering"],
    "Semester4":["Computer Organisation & Architecture","Graph Theory","Operating Systems","Design & Engineering","Constitution Of India","Professional Ethics"],
    "Semester5":["Formal Languages & Automata Theory","Management Of Software Systems","Microprocessors & Microcontrollers","Computer Networks","System Software","Disaster Management"],
    "Semester6":["Computer Graphics & Image Processing","Algorithm Analysis & Design","Industrial Economics & Foreign Trade","DCC","Compiler Design","CCW"],
    "Semester7":["Natural Language Processing","Machine Learning","Artificial Intelligence","Computer Graphics","Industrial Safety Engineering","Cloud Computing"],
    "Semester8":["Distributed Computing","Data Mining","Mobile Computing","Internet Of Things"],
// Add other semesters...
  },
  "ECE": {
    "Semester 1": ["Linear Algebra And Calculus", "Engineering Physics", "Engineering Graphics", "Engineering Chemistry", " Engineering Mechanics", "Life Skills","Basics of Civil And Mechanical","Basics of Electrical &Electronics"],
    "Semester 2": ["Vector Calculus,Differential Equation", "Engineering Physics", "Engineering Graphics", "Engineering Chemistry", " Engineering Mechanics", "Professional Communication","Basics of Civil And Mechanical","Basics of Electrical &Electronics","Programming In C"],
    "Semester 3":["Logic Circuit Design","Design & Engineering","Sustainable Engineering","Network Theory","Professional Ethics"],
    "Semester 4":["Probability,Statistics & Numerical Methods","Analog Circuits","Signals & Systems","Design & Engineering","Sustainable Engineering"],
    "Semester 5":["Linear Integrated Circuits","Analog & Digital Communication","Digital Signal Processing","Control Systems","IEFT"],
    "Semester 6":["Electromagnetics","CCW","VLSI Circuit Design","Information THeory & Coding","IEFT","Management For Engineers","DIP"],
    "Semester 7":["Microwaves & Antennas","Optical Fiber Communication","Biomedical Instrumentation","Machine Learning"],
    "Semester 8":["Wireless Communication",""]
   },
  "EEE": {
    "Semester 1": ["Math 1", "Physics 1", "Electrical Circuits", "Engineering Drawing", "Chemistry", "English"],
    "Semester 2": ["Math 2", "Electromagnetics", "Signals & Systems", "Microprocessors", "Analog Electronics", "Control Systems"],
    "Semester 3": ["Engineering physics", "Programming in C", "Engineering mechanics", "Basics of civil and mechancical engineering", "Professional communication", ],
    "Semester 4": ["Engineering physics", "Programming in C", "Engineering mechanics", "Basics of civil and mechancical engineering", "Professional communication", ],
    "Semester 5": ["Engineering physics", "Programming in C", "Engineering mechanics", "Basics of civil and mechancical engineering", "Professional communication", ],
    "Semester 6": ["Engineering physics", "Programming in C", "Engineering mechanics", "Basics of civil and mechancical engineering", "Professional communication", ],
    "Semester 7": ["Engineering physics", "Programming in C", "Engineering mechanics", "Basics of civil and mechancical engineering", "Professional communication", ],
    "Semester 8": ["Engineering physics", "Programming in C", "Engineering mechanics", "Basics of civil and mechancical engineering", "Professional communication", ],

    // Add other semesters...
  },
  "CIVIL": {
    "Semester 1": ["Math 1", "Physics 1", "Electrical Circuits", "Engineering Drawing", "Chemistry", "English"],
    "Semester 2": ["Math 2", "Electromagnetics", "Signals & Systems", "Microprocessors", "Analog Electronics", "Control Systems"],
    "Semester 3": ["Engineering physics", "Programming in C", "Engineering mechanics", "Basics of civil and mechancical engineering", "Professional communication", ],
    "Semester 4": ["Engineering physics", "Programming in C", "Engineering mechanics", "Basics of civil and mechancical engineering", "Professional communication", ],
    "Semester 5": ["Engineering physics", "Programming in C", "Engineering mechanics", "Basics of civil and mechancical engineering", "Professional communication", ],
    "Semester 6": ["Engineering physics", "Programming in C", "Engineering mechanics", "Basics of civil and mechancical engineering", "Professional communication", ],
    "Semester 7": ["Engineering physics", "Programming in C", "Engineering mechanics", "Basics of civil and mechancical engineering", "Professional communication", ],
    "Semester 8": ["Engineering physics", "Programming in C", "Engineering mechanics", "Basics of civil and mechancical engineering", "Professional communication", ],

    
    // Add other semesters...
  },
  "MECH": {
    "Semester 1": ["Math 1", "Physics 1", "Electrical Circuits", "Engineering Drawing", "Chemistry", "English"],
    "Semester 2": ["Math 2", "Electromagnetics", "Signals & Systems", "Microprocessors", "Analog Electronics", "Control Systems"],
   
    "Semester 3": ["Engineering physics", "Programming in C", "Engineering mechanics", "Basics of civil and mechancical engineering", "Professional communication", ],
    "Semester 4": ["Engineering physics", "Programming in C", "Engineering mechanics", "Basics of civil and mechancical engineering", "Professional communication", ],
    "Semester 5": ["Engineering physics", "Programming in C", "Engineering mechanics", "Basics of civil and mechancical engineering", "Professional communication", ],
    "Semester 6": ["Engineering physics", "Programming in C", "Engineering mechanics", "Basics of civil and mechancical engineering", "Professional communication", ],
    "Semester 7": ["Engineering physics", "Programming in C", "Engineering mechanics", "Basics of civil and mechancical engineering", "Professional communication", ],
    "Semester 8": ["Engineering physics", "Programming in C", "Engineering mechanics", "Basics of civil and mechancical engineering", "Professional communication", ],

    // Add other semesters...
  },
  
  // Add more courses...
};



const removeImage = (filePath) => {
  try {
    filePath = path.join(__dirname, '../', filePath)
    fs.unlink(filePath, err => {
      if(err) throw err
    })
  } catch(err) {
    console.log(err)
    res.redirect('/admin')
  }
}

exports.admin_dashboard = (req, res) => {
  res.render('admin/index',{ courses })
}


exports.books = async (req, res) => {
  try {
    if (!req.session.user) {
      req.flash('error', 'You must be logged in to view books.');
      return res.redirect('/login');
    }
    const userId = req.session.user._id; // ✅ Ensure userId is extracted before using it

    let currentPage = req.params.page || 1;
    let perPage = req.query.perPage || 10;
    let totalBook;

    let query = { userId }; // ✅ Only get books belonging to the logged-in user

    if (req.query.search) {
      query.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { isbn: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    totalBook = await Book.countDocuments(query);

    const books = await Book.find(query)
      .skip((currentPage - 1) * perPage)
      .limit(perPage)
      .sort({ title: 1 });

    res.render('admin/books', {
      books,
      searchOption: req.query,
      currentPage: parseInt(currentPage),
      perPage: parseInt(perPage),
      totalBook: parseInt(totalBook),
      totalPage: Math.ceil(totalBook / perPage),
      msg: req.flash('msg'),
      courses
    });
  } catch (err) {
    console.log(err);
    res.redirect('/admin');
  }
};

exports.add_book_view = (req, res) => {
  res.render("admin/book-add", { 
    courses, 
    selectedCourse: "",  // Ensure selectedCourse is always defined
    selectedSemester: "", 
    selectedSubject: "" 
  });
};


exports.add_book = async (req, res) => {
  try {
    const { isbn, title, author, publish_year, price, course, semester, subject, description, stock } = req.body;
    const errors = validationResult(req);

    // Check for validation errors
    if (!errors.isEmpty()) {
      removeImage(req.files.cover_image[0].path);
      return res.render('admin/book-add', { 
        courses, 
        errors: errors.array(), 
        isbn, 
        title, 
        author, 
        publish_year, 
        price, 
        description, 
        stock,
        selectedCourse: course || "", 
        selectedSemester: semester || "",
        selectedSubject: subject || ""
      });
    }

    // Check if the user is logged in
    if (!req.session.user) {
      req.flash('error', 'You must be logged in to add a book.');
      return res.redirect('/login');
    }

    const userId = req.session.user._id; // Ensure userId is correctly extracted

    const cover_image = req.files.cover_image ? req.files.cover_image[0].filename : null;

    const newBook = new Book({
      isbn,
      title,
      author,
      publish_year,
      price,
      course,
      semester,
      subject,
      description,
      stock,
      cover_image,
      userId, // Use extracted userId
    });

    await newBook.save();
    req.flash('msg', 'New book has been added!');
    res.redirect('/admin/book');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Error adding book. Please try again.');
    res.redirect('/admin/book');
  }
};



exports.detail_book = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id)
    res.render('admin/book-detail', { book, msg: req.flash('msg'), courses })
  } catch (err) {
    console.log(err)
    res.redirect('/admin')
  }
}

exports.update_book_view = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    res.render('admin/book-update', { book, courses, 
      selectedCourse: "",  // Ensure selectedCourse is always defined
      selectedSemester: "", 
      selectedSubject: ""  });
  } catch (err) {
    console.log(err);
    res.redirect('/admin');
  }
};



exports.update_book = async (req, res) => {
  try {
    const { isbn, title, author, publish_year, price, course, semester, subject, description, stock } = req.body;
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      if (req.files.cover_image) removeImage(req.files.cover_image[0].path);
      const book = await Book.findById(req.body.id);
      return res.render('admin/book-update', { courses, errors: errors.array(), book });
    }

    let cover_image;
    if (req.files.cover_image) {
      const book = await Book.findById(req.body.id);
      removeImage(book.coverImagePath);
      cover_image = req.files.cover_image[0].filename;
    } else {
      const book = await Book.findById(req.body.id);
      cover_image = book.cover_image;
    }

    await Book.updateOne({ _id: req.body.id }, {
      $set: {
        isbn, title, author, publish_year, price, course, semester, subject, description, stock, cover_image
      }
    });

    req.flash('msg', 'Book has been updated!');
    res.redirect(`/admin/book/detail/${req.body.id}`);
  } catch (err) {
    console.log(err);
    res.redirect('/admin');
  }
};


exports.delete_book = async (req, res) => {
  try {
    const book = await Book.findById(req.body.book_id)
    const bookTitle = book.title
    removeImage(book.coverImagePath)
    await book.remove()
    req.flash('msg', `Book '${bookTitle}' has been deleted!`)
    res.redirect(`/admin/book`)
  } catch(err) {
    console.log(err)
    res.redirect('/admin')
  }
}


exports.view_orders = async (req, res) => {
  try {
    let date = new Date();
    date.setDate(date.getDate() - 1);

    // Update status of overdue books to "Returned"
    await BorrowHistory.updateMany(
      { return_date: { $lte: date } },
      { $set: { status: "Returned" } }
    );

    // Find returned books and update stock
    BorrowHistory.find({ status: "Returned", book_returned: false })
      .populate("borrowed_book") // Populate book details to access `userId`
      .then(returnedBooks => {
        returnedBooks.forEach(async (book) => {
          if (book.borrowed_book && book.borrowed_book.userId && req.session.user) {
            if (book.borrowed_book.userId.toString() === req.session.user._id.toString()) {
              await Book.updateOne(
                { _id: book.borrowed_book._id },
                { $inc: { stock: 1 } }
              );
            }
          }
        });

        return BorrowHistory.updateMany(
          { status: "Returned", book_returned: false },
          { $set: { book_returned: true } }
        );
      })
      .then(() => {
        // Fetch borrow history and populate book details
        return BorrowHistory.find()
          .populate({ path: "borrowed_by", select: "name" })
          .populate({ path: "borrowed_book", select: "title userId" }) // Get book owner details
          .sort({ created_at: -1 });
      })
      .then(borrowHistory => {
        // ✅ Ensure book & userId exist before filtering
        borrowHistory = borrowHistory.filter(order => 
          order.borrowed_book &&
          order.borrowed_book.userId &&
          req.session.user &&
          order.borrowed_book.userId.toString() === req.session.user._id.toString()
        );

        res.render("admin/orders", { borrowHistory, courses });
      })
      .catch(err => {
        console.log("Error fetching orders:", err);
        res.redirect("/admin");
      });
  } catch (err) {
    console.log("Error in view_orders:", err);
    res.redirect("/admin");
  }
};



exports.view_users = async (req, res) => {
  try {
    const users = await User.find()
    res.render('admin/view-users', { users })
  } catch(err) {
    console.log(err)
    res.redirect('/admin')
  }
}



