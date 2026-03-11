const express = require('express')
const router = express.Router()

const CustomerController = require('../controllers/CustomerController')

router.get('/', CustomerController.showHomePage)

router.get('/product/:slug', CustomerController.showProductDetail)

module.exports = router