const Cart = require('../models/cart.model');
const mongoose = require('mongoose');


// ✅ Ensure cart exists
async function getOrCreateCart(userId) {

  let cart = await Cart
    .findOne({ user: userId })
    .populate('items.product', 'name price image thumbnail');

  if (!cart) {

    cart = await Cart.create({
      user: userId,
      items: []
    });

    cart = await cart.populate(
      'items.product',
      'name price image thumbnail'
    );

  }

  return cart;

}



// ✅ GET CART
async function getCart(req, res) {

  try {

    const cart =
      await getOrCreateCart(req.user.userId);

    res.json(cart);

  }

  catch (err) {

    res.status(500).json({
      message: err.message
    });

  }

}



// ✅ ADD ITEM (FIXED duplicate issue)
async function addItem(req, res) {

  try {

    const { product, quantity = 1 } = req.body;

    if (!product)
      return res.status(400).json({
        message: 'product required'
      });


    const cart =
      await getOrCreateCart(req.user.userId);


    const productId =
      new mongoose.Types.ObjectId(product);


    const existing =
      cart.items.find(item =>
        item.product.equals(productId)
      );


    if (existing) {

      existing.quantity += Number(quantity) || 1;

    }

    else {

      cart.items.push({

        product: productId,

        quantity:
          Number(quantity) || 1

      });

    }


    cart.updatedAt = new Date();

    await cart.save();


    await cart.populate(
      'items.product',
      'name price image thumbnail'
    );


    res.json(cart);

  }

  catch (err) {

    res.status(400).json({
      message: err.message
    });

  }

}



// ✅ UPDATE ITEM (FIXED)
async function updateItem(req, res) {

  try {

    const { product, quantity } = req.body;


    if (!product)
      return res.status(400).json({
        message: 'product required'
      });


    const cart =
      await getOrCreateCart(req.user.userId);


    const productId =
      new mongoose.Types.ObjectId(product);


    const item =
      cart.items.find(i =>
        i.product.equals(productId)
      );


    if (!item)
      return res.status(404).json({
        message: 'Item not found'
      });


    item.quantity =
      Math.max(1, Number(quantity));


    cart.updatedAt = new Date();

    await cart.save();


    await cart.populate(
      'items.product',
      'name price image thumbnail'
    );


    res.json(cart);

  }

  catch (err) {

    res.status(400).json({
      message: err.message
    });

  }

}



// ✅ DELETE ITEM (FIXED — MOST IMPORTANT)
async function removeItem(req, res) {

  try {

    const { productId } = req.params;


    const cart =
      await getOrCreateCart(req.user.userId);


    const id =
      new mongoose.Types.ObjectId(productId);


    cart.items =
      cart.items.filter(item =>
        !item.product.equals(id)
      );


    cart.updatedAt = new Date();

    await cart.save();


    await cart.populate(
      'items.product',
      'name price image thumbnail'
    );


    res.json(cart);

  }

  catch (err) {

    res.status(400).json({
      message: err.message
    });

  }

}



// ✅ CLEAR CART
async function clearCart(req, res) {

  try {

    const cart =
      await getOrCreateCart(req.user.userId);


    cart.items = [];

    cart.updatedAt = new Date();

    await cart.save();


    res.json(cart);

  }

  catch (err) {

    res.status(500).json({
      message: err.message
    });

  }

}



module.exports = {

  getCart,

  addItem,

  updateItem,

  removeItem,

  clearCart

};
