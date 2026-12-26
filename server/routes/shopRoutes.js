import express from 'express';
import * as shop from '../controllers/shopcontroller.js';
import { read as settings } from '../controllers/settingscontroller.js';

const router = express.Router();

router.get('/settings', settings);
router.get('/home', shop.home);
router.get('/categories', shop.categories);
router.get('/products', shop.products);
router.get('/products/:slug', shop.productDetail);

export default router;
