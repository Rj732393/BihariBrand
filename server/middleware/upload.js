import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsRoot = path.join(__dirname, '..', 'uploads');

const extByType = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp'
};

// folder = 'categories' ya 'products'
function makeUpload(folder) {
  const dir = path.join(uploadsRoot, folder);
  fs.mkdirSync(dir, { recursive: true }); // folder nahi hai to bana do

  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, dir),
    filename: (req, file, cb) => {
      const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
      cb(null, unique + extByType[file.mimetype]);
    }
  });

  return multer({
    storage,
    limits: { fileSize: 2 * 1024 * 1024, files: 6 }, // har image 2MB tak
    fileFilter: (req, file, cb) => {
      if (extByType[file.mimetype]) return cb(null, true);
      cb(new Error('Sirf JPG, PNG ya WEBP image allowed hai'));
    }
  });
}

// Upload ki galti ko saaf message me badlo
function handle(middleware) {
  return (req, res, next) => {
    middleware(req, res, (err) => {
      if (err) {
        let message = err.message;
        if (err.code === 'LIMIT_FILE_SIZE') {
          message = 'Har image 2MB se chhoti honi chahiye';
        } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
          message = 'Galat image field, ya gallery me 5 se zyada images hain';
        } else if (err.code === 'LIMIT_FILE_COUNT') {
          message = 'Ek saath 6 se zyada images nahi bhej sakte';
        }
        return res.status(400).json({ message });
      }
      next();
    });
  };
}

const categoryUpload = makeUpload('categories');
const productUpload = makeUpload('products');

// Category: form me image ka field naam "image"
export const categoryImageUpload = handle(categoryUpload.single('image'));

// Product: "image" (main, 1) aur "gallery" (extra, max 5)
export const productImageUpload = handle(
  productUpload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'gallery', maxCount: 5 }
  ])
);