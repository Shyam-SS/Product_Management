const Category = require('../models/categoryModel')
const slugify = require('slugify')

class CategoryController {

  async getAllCategories(req, res) {
    try {
      const categories = await Category.find({ isDeleted: false }).sort({ createdAt: -1 })

      res.render('admin/categories/index', {
        title: 'Categories',
        categories,
      })
    } catch (error) {
      console.error('getAllCategories error:', error.message)
      res.status(500).send('Server Error')
    }
  }

  showCreateCategoryForm(req, res) {
    res.render('admin/categories/form', {
      title: 'Add Category',
      category: null,
      errors: [],
    })
  }

  async createCategory(req, res, next) {
    try {
      if (next === 'validation' || req.validationErrors) {
        return res.render('admin/categories/form', {
          title: 'Add Category',
          category: { name: req.body.name },
          errors: req.validationErrors,
        })
      }

      const slug = slugify(req.body.name, { lower: true, strict: true })

      const existingCategory = await Category.findOne({ slug })
      if (existingCategory) {
        return res.render('admin/categories/form', {
          title: 'Add Category',
          category: { name: req.body.name },
          errors: ['A category with this name already exists'],
        })
      }

      await Category.create({ name: req.body.name, slug })

      req.flash('success', 'Category added successfully')
      res.redirect('/admin/categories')
    } catch (error) {
      console.error('createCategory error:', error.message)
      res.status(500).send('Server Error')
    }
  }

  async showEditCategoryForm(req, res) {
    try {
      const category = await Category.findById(req.params.id)

      if (!category || category.isDeleted) {
        req.flash('error', 'Category not found')
        return res.redirect('/admin/categories')
      }

      res.render('admin/categories/form', {
        title: 'Edit Category',
        category,
        errors: [],
      })
    } catch (error) {
      console.error('showEditCategoryForm error:', error.message)
      res.status(500).send('Server Error')
    }
  }

  async updateCategory(req, res) {
    try {
      if (req.validationErrors) {
        const category = await Category.findById(req.params.id)
        return res.render('admin/categories/form', {
          title: 'Edit Category',
          category,
          errors: req.validationErrors,
        })
      }

      const slug = slugify(req.body.name, { lower: true, strict: true })

      const existingCategory = await Category.findOne({ slug, _id: { $ne: req.params.id } })
      if (existingCategory) {
        const category = await Category.findById(req.params.id)
        return res.render('admin/categories/form', {
          title: 'Edit Category',
          category,
          errors: ['A category with this name already exists'],
        })
      }

      await Category.findByIdAndUpdate(req.params.id, { name: req.body.name, slug })

      req.flash('success', 'Category updated successfully')
      res.redirect('/admin/categories')
    } catch (error) {
      console.error('updateCategory error:', error.message)
      res.status(500).send('Server Error')
    }
  }

  
  async deleteCategory(req, res) {
    try {
      const category = await Category.findById(req.params.id)

      if (!category || category.isDeleted) {
        req.flash('error', 'Category not found')
        return res.redirect('/admin/categories')
      }

      await Category.findByIdAndUpdate(req.params.id, { isDeleted: true })

      req.flash('success', 'Category deleted successfully')
      res.redirect('/admin/categories')
    } catch (error) {
      console.error('deleteCategory error:', error.message)
      res.status(500).send('Server Error')
    }
  }
  async restoreCategory(req, res) {
  try {
    const category = await Category.findById(req.params.id)

    if (!category) {
      req.flash('error', 'Category not found')
      return res.redirect('/admin/trash')
    }

    await Category.findByIdAndUpdate(req.params.id, { isDeleted: false })

    req.flash('success', 'Category restored successfully')
    res.redirect('/admin/trash')
  } catch (error) {
    console.error('restoreCategory error:', error.message)
    res.status(500).send('Server Error')
  }
}
  
}

module.exports = new CategoryController()