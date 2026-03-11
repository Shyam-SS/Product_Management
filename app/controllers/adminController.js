const Product = require('../models/product')
const Category = require('../models/categoryModel')

class AdminController {
  async dashboard(req, res) {
    try {
      const totalProducts = await Product.countDocuments({ isDeleted: false })
      const totalCategories = await Category.countDocuments({ isDeleted: false })

      res.render('admin/dashboard', {
        title: 'Admin Dashboard',
        totalProducts,
        totalCategories,
      })
    } catch (error) {
      console.error('Dashboard error:', error.message)
      res.status(500).send('Server Error')
    }
  }

  async showTrash(req, res) {
  try {
    const deletedCategories = await Category.find({ isDeleted: true }).sort({ updatedAt: -1 })
    const deletedProducts = await Product.find({ isDeleted: true }).sort({ updatedAt: -1 })
    const categories = await Category.find({ isDeleted: false })

    const deletedProductList = deletedProducts.map(product => {
      const category = categories.find(cat =>
        cat._id.toString() === product.categoryId.toString()
      )
      return { ...product.toObject(), category }
    })

    res.render('admin/trash', {
      title: 'Trash',
      deletedCategories,
      deletedProducts: deletedProductList,
    })
  } catch (error) {
    console.error('showTrash error:', error.message)
    res.status(500).send('Server Error')
  }
}
}

module.exports = new AdminController()