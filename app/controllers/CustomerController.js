const Product = require('../models/product')
const Category = require('../models/categoryModel')

class CustomerController {

  async showHomePage(req, res) {
    try {
      const { keyword, categoryId } = req.query

      const categories = await Category.find({ isDeleted: false }).sort({ name: 1 })

      const query = { isDeleted: false }

      if (categoryId) {
        query.categoryId = categoryId
      }

      if (keyword) {
        query.$or = [
          { name: { $regex: keyword, $options: 'i' } },
          { description: { $regex: keyword, $options: 'i' } },
        ]
      }

      const products = await Product.find(query).sort({ createdAt: -1 })

      const productList = products.map(product => {
        const category = categories.find(cat =>
          cat._id.toString() === product.categoryId.toString()
        )
        return { ...product.toObject(), category }
      })

      res.render('customer/home', {
        title: 'All Products',
        products: productList,
        categories,
        keyword: keyword || '',
        selectedCategory: categoryId || '',
      })
    } catch (error) {
      console.error('showHomePage error:', error.message)
      res.status(500).send('Server Error')
    }
  }

  async showProductDetail(req, res) {
    try {
      const { slug } = req.params

      const product = await Product.findOne({ slug, isDeleted: false })

      if (!product) {
        return res.status(404).render('404', { title: 'Product Not Found' })
      }

      const category = await Category.findById(product.categoryId)

      res.render('customer/detail', {
        title: product.name,
        product: { ...product.toObject(), category },
      })
    } catch (error) {
      console.error('showProductDetail error:', error.message)
      res.status(500).send('Server Error')
    }
  }
}

module.exports = new CustomerController();