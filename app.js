require('dotenv').config()
const express = require('express')
const path = require('path')
const connectDB = require('./app/config/db')
const session = require('express-session')
const flash = require('connect-flash')

const adminRoutes = require('./app/route/adminRoute')
const customerRoutes = require('./app/route/customerRoute')

const app = express()

connectDB()

app.use(express.urlencoded({ extended: true }))
app.use(express.json())

app.use(session({
  secret: process.env.SESSION_SECRET || 'secret123',
  resave: false,
  saveUninitialized: false,
}))
app.use(flash())

app.use((req, res, next) => {
  res.locals.success = req.flash('success')
  res.locals.error = req.flash('error')
  next()
})

app.set('view engine', 'ejs')
app.set('views', path.join(__dirname, 'views'))

app.use(express.static(path.join(__dirname, 'public')))
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

app.use('/admin', adminRoutes)
app.use('/', customerRoutes)

app.use((req, res) => {
  res.status(404).render('404', { title: 'Page Not Found' })
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})