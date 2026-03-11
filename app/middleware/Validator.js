const Joi = require('joi')

const schemas = {
  category: Joi.object({
    name: Joi.string().min(2).max(100).required().messages({
      'string.empty': 'Category name is required',
      'string.min': 'Name must be at least 2 characters',
      'string.max': 'Name cannot exceed 100 characters',
    }),
  }),

  product: Joi.object({
    name: Joi.string().min(2).max(100).required().messages({
      'string.empty': 'Product name is required',
      'string.min': 'Product name must be at least 2 characters',
      'string.max': 'Product name cannot exceed 100 characters',
    }),
    categoryId: Joi.string().required().messages({
      'string.empty': 'Please select a category',
    }),
    description: Joi.string().min(10).required().messages({
      'string.empty': 'Description is required',
      'string.min': 'Description must be at least 10 characters',
    }),
  }),
}

const validate = (schemaName) => {
  return (req, res, next) => {
    const schema = schemas[schemaName]

    if (!schema) {
      return next(new Error(`Schema "${schemaName}" not found`))
    }

    const { error } = schema.validate(req.body, { abortEarly: false })

    if (error) {
      req.validationErrors = error.details.map(err => err.message)
    }

    next()
  }
}

module.exports = validate