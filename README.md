# Textbook Exchange Platform

Textbook Exchange Platform is a full stack monolith web application built with Node.js, Express.js, and MongoDB (and Bootstrap).

This app is built for practice purposes and available publicly, where users can view all books, popular books, recently added books, filter books by genres, and search books by title.

Some features require user authentication to be available, such as accessing the book cart, borrowing book(s), viewing currently borrowed book(s), viewing their profile, and their borrow history.

Users authenticated as admin can access the admin dashboard where admin can perform CRUD for books, view borrow history of all users, and view all user public information.

## Links

- [Repository](https://github.com/akhila200405/textbook-exchange-platform)
- [Live Demo](#)

## Build With
- [Node.js](https://nodejs.org/en/)
- [Express.js](https://expressjs.com/)
- [MongoDB](https://www.mongodb.com/)
- [Bootstrap 5](https://getbootstrap.com/)

# Getting Started

## Prerequisites
- [Node.js v16+](https://nodejs.org/en/)
- [npm v8+](https://www.npmjs.com/)

## Installation

Clone this repository:
```sh
git clone https://github.com/akhila200405/textbook-exchange-platform.git
```

Navigate to the project directory:
```sh
cd textbook-exchange-platform
```

Install dependencies:
```sh
npm install
```

Copy `.env.example` to `.env` and configure your environment variables:
```sh
PORT=3000
DB_URL=YOUR_MONGODB_URL
JWT_PRIVATE_KEY=YOUR_SECRET_KEY
```

Start the development server:
```sh
npm start
```

## Features
- User authentication
- Browse, search, and filter books
- Borrow and return book system
- User profile and history
- Admin dashboard
- CRUD operations for books

## License
MIT License
