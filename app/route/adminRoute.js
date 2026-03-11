const express = require('express')
const router = express.Router()

const AdminController = require('../controllers/adminController')
const CategoryController = require('../controllers/categoryController')
const ProductController = require('../controllers/ProductController')
const validate = require('../middleware/Validator')
const upload = require('../config/multer')

// ─── Dashboard ────────────────────────────────────────────────────
router.get('/', AdminController.dashboard)
router.get('/trash', AdminController.showTrash)


// ─── Category Routes ──────────────────────────────────────────────
router.get('/categories', CategoryController.getAllCategories)
router.get('/categories/create', CategoryController.showCreateCategoryForm)
router.post('/categories/create', validate('category'), CategoryController.createCategory)
router.get('/categories/edit/:id', CategoryController.showEditCategoryForm)
router.post('/categories/edit/:id', validate('category'), CategoryController.updateCategory)
router.post('/categories/delete/:id', CategoryController.deleteCategory)
router.post('/categories/restore/:id', CategoryController.restoreCategory)

// ─── Product Routes ───────────────────────────────────────────────
router.get('/products', ProductController.getAllProducts)
router.get('/products/create', ProductController.showCreateProductForm)
router.post('/products/create', upload.single('image'), validate('product'), ProductController.createProduct)
router.get('/products/edit/:id', ProductController.showEditProductForm)
router.post('/products/edit/:id', upload.single('image'), validate('product'), ProductController.updateProduct)
router.post('/products/delete/:id', ProductController.deleteProduct)
router.post('/products/restore/:id', ProductController.restoreProduct)

module.exports = router
