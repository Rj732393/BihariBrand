import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import * as category from '../models/categorymodel.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SERVER_ROOT = path.join(__dirname, '..');

// "Chips & Namkeen" -> "chips-namkeen"
function makeSlug(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
}

// Disk se image file hatao (galti se bhi crash na ho)
async function deleteImageFile(imageUrl) {
  if (!imageUrl || !imageUrl.startsWith('/uploads/')) return;
  try {
    await fs.unlink(path.join(SERVER_ROOT, imageUrl));
  } catch (e) {
    // file pehle se nahi hai to koi baat nahi
  }
}

// Error bhejne se pehle: abhi upload hui image ko hata do
async function reject(res, status, message, uploadedUrl) {
  await deleteImageFile(uploadedUrl);
  return res.status(status).json({ message });
}

function readFields(body) {
  const name = String(body.name || '').trim();
  const slug = makeSlug(body.slug || name);
  const isActive = !(body.isActive === 'false' || body.isActive === false);
  return { name, slug, isActive };
}

// GET /api/admin/categories
export async function list(req, res) {
  try {
    res.json(await category.getAll());
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

// POST /api/admin/categories
export async function create(req, res) {
  const uploadedUrl = req.file ? '/uploads/categories/' + req.file.filename : null;
  try {
    const { name, slug, isActive } = readFields(req.body || {});

    if (!name) {
      return reject(res, 400, 'Category ka naam likho', uploadedUrl);
    }
    if (name.length > 100) {
      return reject(res, 400, 'Naam 100 characters se chhota rakho', uploadedUrl);
    }
    if (!slug) {
      return reject(
        res,
        400,
        'Slug ke liye English letters ya numbers chahiye',
        uploadedUrl
      );
    }
    if (await category.slugExists(slug)) {
      return reject(res, 409, 'Ye slug pehle se hai, doosra rakho', uploadedUrl);
    }

    const id = await category.create({ name, slug, imageUrl: uploadedUrl, isActive });
    res.status(201).json({ id, message: 'Category add ho gayi' });
  } catch (err) {
    console.error(err);
    await deleteImageFile(uploadedUrl);
    res.status(500).json({ message: 'Server error' });
  }
}

// PUT /api/admin/categories/:id
export async function update(req, res) {
  const uploadedUrl = req.file ? '/uploads/categories/' + req.file.filename : null;
  try {
    const id = parseInt(req.params.id, 10);
    if (!id) return reject(res, 400, 'Galat id', uploadedUrl);

    const existing = await category.getById(id);
    if (!existing) {
      return reject(res, 404, 'Category nahi mili', uploadedUrl);
    }

    const body = req.body || {};
    const { name, slug, isActive } = readFields(body);
    const removeImage = body.removeImage === 'true';

    if (!name) {
      return reject(res, 400, 'Category ka naam likho', uploadedUrl);
    }
    if (name.length > 100) {
      return reject(res, 400, 'Naam 100 characters se chhota rakho', uploadedUrl);
    }
    if (!slug) {
      return reject(
        res,
        400,
        'Slug ke liye English letters ya numbers chahiye',
        uploadedUrl
      );
    }
    if (await category.slugExists(slug, id)) {
      return reject(res, 409, 'Ye slug pehle se hai, doosra rakho', uploadedUrl);
    }

    // Final image kaun si rahegi
    let imageUrl = existing.ImageUrl;
    if (uploadedUrl) imageUrl = uploadedUrl;
    else if (removeImage) imageUrl = null;

    await category.update(id, { name, slug, imageUrl, isActive });

    // Purani image ab kaam ki nahi
    if (existing.ImageUrl && existing.ImageUrl !== imageUrl) {
      await deleteImageFile(existing.ImageUrl);
    }

    res.json({ message: 'Category update ho gayi' });
  } catch (err) {
    console.error(err);
    await deleteImageFile(uploadedUrl);
    res.status(500).json({ message: 'Server error' });
  }
}

// DELETE /api/admin/categories/:id
export async function remove(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (!id) return res.status(400).json({ message: 'Galat id' });

    const existing = await category.getById(id);
    if (!existing) {
      return res.status(404).json({ message: 'Category nahi mili' });
    }

    const total = await category.countProducts(id);
    if (total > 0) {
      return res.status(409).json({
        message:
          'Is category me ' + total + ' product(s) hain. Pehle unhe hatao, ya category ko Inactive kar do.'
      });
    }

    await category.remove(id);
    await deleteImageFile(existing.ImageUrl);
    res.json({ message: 'Category delete ho gayi' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}