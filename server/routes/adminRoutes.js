import express from 'express';
import { authRequired, adminOnly } from '../middleware/auth.js';
import { categoryImageUpload, productImageUpload } from '../middleware/upload.js';
import * as categoryController from '../controllers/categorycontroller.js';
import * as sellerController from '../controllers/sellercontroller.js';
import * as productController from '../controllers/productcontroller.js';
import * as settingsController from '../controllers/settingscontroller.js';

const router = express.Router();

// Is file ke saare routes sirf logged-in admin ke liye
router.use(authRequired, adminOnly);

router.get('/ping', (req, res) => {
  res.json({ message: 'Admin access OK', user: req.user });
});

// ---------- Categories ----------
router.get('/categories', categoryController.list);
router.post('/categories', categoryImageUpload, categoryController.create);
router.put('/categories/:id', categoryImageUpload, categoryController.update);
router.delete('/categories/:id', categoryController.remove);

// ---------- Sellers ----------
router.get('/sellers', sellerController.list);
router.post('/sellers', sellerController.create);
router.put('/sellers/:id', sellerController.update);
router.delete('/sellers/:id', sellerController.remove);

// ---------- Products ----------
router.get('/products', productController.list);
router.get('/products/:id', productController.getOne);
router.post('/products', productImageUpload, productController.create);
router.put('/products/:id', productImageUpload, productController.update);
router.delete('/products/:id', productController.remove);

// ---------- Site Settings ----------
router.get('/settings', settingsController.read);
router.put('/settings', settingsController.update);

export default router;