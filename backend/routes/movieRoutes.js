const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/authMiddleware');
const {
  listMovies,
  addMovie,
  editMovie,
  removeMovie,
  validateMovie,
  handleValidationErrors,
} = require('../controllers/movieController');

// All movie routes are protected
router.get('/', verifyToken, listMovies);
router.post('/', verifyToken, validateMovie, handleValidationErrors, addMovie);
router.put('/:id', verifyToken, validateMovie, handleValidationErrors, editMovie);
router.delete('/:id', verifyToken, removeMovie);

module.exports = router;

