const mongoose = require('mongoose');
const path = require('path');

const coverImageBasePath = 'public/images';

const bookSchema = new mongoose.Schema({
  isbn: { type: String, required: true, unique: true, trim: true },
  title: { type: String, required: true, trim: true },
  author: { type: String, required: true },
  publish_year: { type: String, required: true, minlength: 3, maxlength: 4 },
  price: { type: Number, required: true },
  course: { type: String, required: true },
  semester: { type: String, required: true },
  subject: { type: String, required: true },
  description: { type: String, required: true },
  stock: { type: Number, required: true },
  cover_image: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true }, // ✅ Reference to User
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// Virtual property for cover image path
bookSchema.virtual('coverImagePath').get(function() {
  return this.cover_image ? path.join('/', coverImageBasePath, this.cover_image) : '';
});

module.exports = mongoose.models.Book || mongoose.model('Book', bookSchema);
