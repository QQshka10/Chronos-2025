const express = require('express');
const {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory
} = require('../controllers/categoryController');
const authMiddleware = require('../middleware/auth');
const { validateId } = require('../middleware/validation');

const router = express.Router();

router.use(authMiddleware);

router.get('/', getCategories);

router.get('/:id', validateId, getCategory);

router.post('/', createCategory);

router.put('/:id', validateId, updateCategory);

router.delete('/:id', validateId, deleteCategory);

module.exports = router;