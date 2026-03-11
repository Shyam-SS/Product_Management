const Product = require("../models/product");
const Category = require("../models/categoryModel");
const slugify = require("slugify");
const fs = require("fs");
const path = require("path");

const deleteImage = (imageName) => {
  if (!imageName) return;
  const imagePath = path.join(__dirname, "..", "uploads", imageName);
  if (fs.existsSync(imagePath)) {
    fs.unlinkSync(imagePath);
  }
};

class ProductController {
  async getAllProducts(req, res) {
    try {
      const products = await Product.find({ isDeleted: false }).sort({
        createdAt: -1,
      });
      const categories = await Category.find({ isDeleted: false });

      const productList = products.map((product) => {
        const category = categories.find(
          (cat) => cat._id.toString() === product.categoryId.toString(),
        );
        return { ...product.toObject(), category };
      });

      res.render("admin/products/index", {
        title: "Products",
        products: productList,
      });
    } catch (error) {
      console.error("getAllProducts error:", error.message);
      res.status(500).send("Server Error");
    }
  }

  async showCreateProductForm(req, res) {
    try {
      const categories = await Category.find({ isDeleted: false });

      res.render("admin/products/form", {
        title: "Add Product",
        product: null,
        categories,
        errors: [],
      });
    } catch (error) {
      console.error("showCreateProductForm error:", error.message);
      res.status(500).send("Server Error");
    }
  }

  async createProduct(req, res) {
    try {
      if (req.validationErrors) {
        const categories = await Category.find({ isDeleted: false });

        if (req.file) deleteImage(req.file.filename);

        return res.render("admin/products/form", {
          title: "Add Product",
          product: { ...req.body },
          categories,
          errors: req.validationErrors,
        });
      }

      const slug = slugify(req.body.name, { lower: true, strict: true });

      const existingProduct = await Product.findOne({ slug });
      if (existingProduct) {
        const categories = await Category.find({ isDeleted: false });
        if (req.file) deleteImage(req.file.filename);

        return res.render("admin/products/form", {
          title: "Add Product",
          product: { ...req.body },
          categories,
          errors: ["A product with this name already exists"],
        });
      }

      await Product.create({
        name: req.body.name,
        slug,
        categoryId: req.body.categoryId,
        description: req.body.description,
        image: req.file ? req.file.filename : null,
      });

      req.flash("success", "Product added successfully");
      res.redirect("/admin/products");
    } catch (error) {
      console.error("createProduct error:", error.message);
      res.status(500).send("Server Error");
    }
  }

  async showEditProductForm(req, res) {
    try {
      const product = await Product.findById(req.params.id);

      if (!product || product.isDeleted) {
        req.flash("error", "Product not found");
        return res.redirect("/admin/products");
      }

      const categories = await Category.find({ isDeleted: false });

      res.render("admin/products/form", {
        title: "Edit Product",
        product,
        categories,
        errors: [],
      });
    } catch (error) {
      console.error("showEditProductForm error:", error.message);
      res.status(500).send("Server Error");
    }
  }

  async updateProduct(req, res) {
    try {
      const product = await Product.findById(req.params.id);

      if (!product || product.isDeleted) {
        req.flash("error", "Product not found");
        return res.redirect("/admin/products");
      }

      if (req.validationErrors) {
        const categories = await Category.find({ isDeleted: false });
        if (req.file) deleteImage(req.file.filename);

        return res.render("admin/products/form", {
          title: "Edit Product",
          product: { ...product.toObject(), ...req.body },
          categories,
          errors: req.validationErrors,
        });
      }

      const slug = slugify(req.body.name, { lower: true, strict: true });

      const existingProduct = await Product.findOne({
        slug,
        _id: { $ne: req.params.id },
      });
      if (existingProduct) {
        const categories = await Category.find({ isDeleted: false });
        if (req.file) deleteImage(req.file.filename);

        return res.render("admin/products/form", {
          title: "Edit Product",
          product: { ...product.toObject(), ...req.body },
          categories,
          errors: ["A product with this name already exists"],
        });
      }

      let imageName = product.image;
      if (req.file) {
        deleteImage(product.image);
        imageName = req.file.filename;
      }

      await Product.findByIdAndUpdate(req.params.id, {
        name: req.body.name,
        slug,
        categoryId: req.body.categoryId,
        description: req.body.description,
        image: imageName,
      });

      req.flash("success", "Product updated successfully");
      res.redirect("/admin/products");
    } catch (error) {
      console.error("updateProduct error:", error.message);
      res.status(500).send("Server Error");
    }
  }

  async deleteProduct(req, res) {
    try {
      const product = await Product.findById(req.params.id);

      if (!product || product.isDeleted) {
        req.flash("error", "Product not found");
        return res.redirect("/admin/products");
      }

      deleteImage(product.image);

      await Product.findByIdAndUpdate(req.params.id, { isDeleted: true });

      req.flash("success", "Product deleted successfully");
      res.redirect("/admin/products");
    } catch (error) {
      console.error("deleteProduct error:", error.message);
      res.status(500).send("Server Error");
    }
  }

async restoreProduct(req, res) {
  try {
    const product = await Product.findById(req.params.id)

    if (!product) {
      req.flash('error', 'Product not found')
      return res.redirect('/admin/trash')
    }

    await Product.findByIdAndUpdate(req.params.id, { isDeleted: false })

    req.flash('success', 'Product restored successfully')
    res.redirect('/admin/trash')
  } catch (error) {
    console.error('restoreProduct error:', error.message)
    res.status(500).send('Server Error')
  }
}
}

module.exports = new ProductController();
