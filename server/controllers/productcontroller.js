import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import * as product from '../models/productmodel.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SERVER_ROOT = path.join(__dirname, '..');
const MAX_GALLERY = 5;

// ---------- chhote helpers ----------

const clean = (v) => String(v ?? '').trim();
const orNull = (v) => (v === '' ? null : v);
const readBool = (v, def) =>
  v === undefined ? def : !(v === false || v === 'false' || v === '0');

// "Choco Cookies" -> "choco-cookies"
function makeSlug(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 150);
}

async function deleteImageFile(imageUrl) {
  if (!imageUrl || !imageUrl.startsWith('/uploads/')) return;
  try {
    await fs.unlink(path.join(SERVER_ROOT, imageUrl));
  } catch (e) {
    // file pehle se nahi hai to koi baat nahi
  }
}

async function deleteFiles(urls) {
  for (const u of urls) await deleteImageFile(u);
}

// Form me bheji hui images ke URLs
function readUploads(req) {
  const files = req.files || {};
  const main = files.image && files.image[0];
  return {
    mainUrl: main ? '/uploads/products/' + main.filename : null,
    galleryUrls: (files.gallery || []).map((f) => '/uploads/products/' + f.filename)
  };
}

// Error bhejne se pehle abhi upload hui saari images hata do
async function reject(res, status, message, uploaded) {
  await deleteFiles([uploaded.mainUrl, ...uploaded.galleryUrls].filter(Boolean));
  return res.status(status).json({ message });
}

// sellers: JSON array ya JSON text dono chalenge
function parseSellers(raw) {
  let list = raw;
  if (typeof raw === 'string') {
    try {
      list = JSON.parse(raw || '[]');
    } catch (e) {
      return { error: 'Sellers ka data galat hai' };
    }
  }
  if (list === undefined || list === null) list = [];
  if (!Array.isArray(list)) return { error: 'Sellers ka data galat hai' };
  if (list.length > 50) return { error: 'Itne zyada sellers add nahi ho sakte' };

  const seen = new Set();
  const out = [];
  for (const row of list) {
    const sellerId = parseInt(row && row.sellerId, 10);
    const price = Math.round(Number(row && row.price) * 100) / 100;
    const stock = Number(row && row.stock);

    if (!sellerId) return { error: 'Har row me seller chuno' };
    if (seen.has(sellerId)) return { error: 'Ek seller ek product me do baar nahi ho sakta' };
    seen.add(sellerId);

    if (!Number.isFinite(price) || price < 0 || price > 100000) {
      return { error: 'Seller ki price 0 se 1,00,000 ke beech me rakho' };
    }
    if (!Number.isInteger(stock) || stock < 0 || stock > 1000000) {
      return { error: 'Stock poora number hona chahiye (0 ya usse zyada)' };
    }
    out.push({
      sellerId,
      price,
      stock,
      isActive: readBool(row.isActive, true)
    });
  }
  return { sellers: out };
}

// Form ka data check karo. Galti ho to { error }, sahi ho to { data, sellers }
function validate(body) {
  const name = clean(body.name);
  const slug = makeSlug(body.slug || name);
  const categoryId = parseInt(body.categoryId, 10);
  const brand = clean(body.brand);
  const description = clean(body.description);
  const shortDescription = clean(body.shortDescription);
  const ingredients = clean(body.ingredients);
  const shelfLife = clean(body.shelfLife);
  const storageInfo = clean(body.storageInfo);
  const weight = clean(body.weight);
  const emoji = clean(body.emoji);
  const color1 = clean(body.color1);
  const color2 = clean(body.color2);

  // Highlights: har line ek point
  const highlights = clean(body.highlights)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .join('\n');

  const mrpRaw = clean(body.mrp);
  const mrp = Math.round(Number(mrpRaw) * 100) / 100;

  if (!name) return { error: 'Product ka naam likho' };
  if (name.length > 150) return { error: 'Naam 150 characters se chhota rakho' };
  if (!slug) return { error: 'Slug ke liye English letters ya numbers chahiye' };
  if (!categoryId) return { error: 'Category chuno' };

  if (mrpRaw === '' || !Number.isFinite(mrp) || mrp <= 0 || mrp > 100000) {
    return { error: 'MRP 0 se zyada aur 1,00,000 tak rakho' };
  }

  if (brand.length > 100) return { error: 'Brand ka naam 100 characters se chhota rakho' };
  if (weight.length > 30) return { error: 'Weight 30 characters se chhota rakho' };
  if (shortDescription.length > 200) return { error: 'Short description 200 characters tak rakho' };
  if (description.length > 2000) return { error: 'Description 2000 characters tak rakho' };
  if (highlights.length > 1000) return { error: 'Highlights 1000 characters tak rakho' };
  if (ingredients.length > 1000) return { error: 'Ingredients 1000 characters tak rakho' };
  if (shelfLife.length > 50) return { error: 'Shelf life 50 characters tak rakho' };
  if (storageInfo.length > 300) return { error: 'Storage info 300 characters tak rakho' };
  if (emoji.length > 10) return { error: 'Emoji 10 characters se chhota rakho' };

  const colorOk = (c) => c === '' || /^#[0-9a-fA-F]{6}$/.test(c);
  if (!colorOk(color1) || !colorOk(color2)) {
    return { error: 'Color #RRGGBB format me do (jaise #e8a317)' };
  }

  const parsed = parseSellers(body.sellers);
  if (parsed.error) return { error: parsed.error };

  const isActive = readBool(body.isActive, true);
  if (isActive && !parsed.sellers.some((s) => s.isActive)) {
    return {
      error:
        'Active product ke liye kam se kam 1 active seller add karo (ya product ko Inactive rakho)'
    };
  }

  return {
    data: {
      categoryId,
      name,
      slug,
      brand: orNull(brand),
      description: orNull(description),
      shortDescription: orNull(shortDescription),
      highlights: orNull(highlights),
      ingredients: orNull(ingredients),
      shelfLife: orNull(shelfLife),
      storageInfo: orNull(storageInfo),
      weight: orNull(weight),
      mrp,
      emoji: orNull(emoji),
      color1: orNull(color1),
      color2: orNull(color2),
      isVeg: readBool(body.isVeg, true),
      isFeatured: readBool(body.isFeatured, false),
      isActive
    },
    sellers: parsed.sellers
  };
}

// Database se jude checks (category, seller ids)
async function checkRelations(data, sellers) {
  if (!(await product.categoryExists(data.categoryId))) {
    return 'Ye category exist nahi karti';
  }
  const ids = sellers.map((s) => s.sellerId);
  if ((await product.countSellersByIds(ids)) !== ids.length) {
    return 'Koi seller database me nahi mila';
  }
  return null;
}

function priceWarnings(data, sellers) {
  const over = sellers.filter((s) => s.price > data.mrp).length;
  return over ? [over + ' seller ki price MRP se zyada hai'] : [];
}

// ---------- API handlers ----------

// GET /api/admin/products?search=&categoryId=&status=
export async function list(req, res) {
  try {
    const status = ['all', 'active', 'inactive'].includes(req.query.status)
      ? req.query.status
      : 'all';
    const rows = await product.getAll({
      search: clean(req.query.search).slice(0, 100),
      categoryId: parseInt(req.query.categoryId, 10) || 0,
      status
    });
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

// GET /api/admin/products/:id
export async function getOne(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (!id) return res.status(400).json({ message: 'Galat id' });

    const row = await product.getById(id);
    if (!row) return res.status(404).json({ message: 'Product nahi mila' });

    const [sellers, gallery] = await Promise.all([
      product.getSellers(id),
      product.getGallery(id)
    ]);
    res.json({ ...row, sellers, gallery });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

// POST /api/admin/products
export async function create(req, res) {
  const uploaded = readUploads(req);
  try {
    const { error, data, sellers } = validate(req.body || {});
    if (error) return reject(res, 400, error, uploaded);

    const relationError = await checkRelations(data, sellers);
    if (relationError) return reject(res, 400, relationError, uploaded);

    if (await product.slugExists(data.slug)) {
      return reject(res, 409, 'Ye slug pehle se hai, doosra rakho', uploaded);
    }

    const id = await product.create(
      { ...data, imageUrl: uploaded.mainUrl },
      sellers,
      uploaded.galleryUrls
    );
    res.status(201).json({
      id,
      message: 'Product add ho gaya',
      warnings: priceWarnings(data, sellers)
    });
  } catch (err) {
    console.error(err);
    await deleteFiles([uploaded.mainUrl, ...uploaded.galleryUrls].filter(Boolean));
    res.status(500).json({ message: 'Server error' });
  }
}

// PUT /api/admin/products/:id
export async function update(req, res) {
  const uploaded = readUploads(req);
  try {
    const id = parseInt(req.params.id, 10);
    if (!id) return reject(res, 400, 'Galat id', uploaded);

    const existing = await product.getById(id);
    if (!existing) return reject(res, 404, 'Product nahi mila', uploaded);

    const body = req.body || {};
    const { error, data, sellers } = validate(body);
    if (error) return reject(res, 400, error, uploaded);

    const relationError = await checkRelations(data, sellers);
    if (relationError) return reject(res, 400, relationError, uploaded);

    if (await product.slugExists(data.slug, id)) {
      return reject(res, 409, 'Ye slug pehle se hai, doosra rakho', uploaded);
    }

    // Gallery: hataani wali ids (sirf is product ki apni images)
    const gallery = await product.getGallery(id);
    let wanted = [];
    try {
      const raw =
        typeof body.removeGalleryIds === 'string'
          ? JSON.parse(body.removeGalleryIds || '[]')
          : body.removeGalleryIds || [];
      wanted = Array.isArray(raw) ? raw.map((n) => parseInt(n, 10)) : [];
    } catch (e) {
      return reject(res, 400, 'Gallery ka data galat hai', uploaded);
    }
    const removeRows = gallery.filter((g) => wanted.includes(g.Id));

    const finalCount = gallery.length - removeRows.length + uploaded.galleryUrls.length;
    if (finalCount > MAX_GALLERY) {
      return reject(
        res,
        400,
        'Gallery me maximum ' + MAX_GALLERY + ' images ho sakti hain',
        uploaded
      );
    }

    // Main image: nayi aayi to wo, "hatao" bola to khaali, warna purani
    let imageUrl = existing.ImageUrl;
    if (uploaded.mainUrl) imageUrl = uploaded.mainUrl;
    else if (body.removeImage === 'true' || body.removeImage === true) imageUrl = null;

    await product.update(
      id,
      { ...data, imageUrl },
      sellers,
      removeRows.map((g) => g.Id),
      uploaded.galleryUrls
    );

    // Ab purani files disk se hata do
    if (existing.ImageUrl && existing.ImageUrl !== imageUrl) {
      await deleteImageFile(existing.ImageUrl);
    }
    await deleteFiles(removeRows.map((g) => g.ImageUrl));

    res.json({
      message: 'Product update ho gaya',
      warnings: priceWarnings(data, sellers)
    });
  } catch (err) {
    console.error(err);
    await deleteFiles([uploaded.mainUrl, ...uploaded.galleryUrls].filter(Boolean));
    res.status(500).json({ message: 'Server error' });
  }
}

// DELETE /api/admin/products/:id
export async function remove(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (!id) return res.status(400).json({ message: 'Galat id' });

    const existing = await product.getById(id);
    if (!existing) return res.status(404).json({ message: 'Product nahi mila' });

    const orders = await product.countOrders(id);
    if (orders > 0) {
      return res.status(409).json({
        message:
          'Ye product ' + orders + ' order item(s) me aa chuka hai, isliye delete nahi hoga. Isse Inactive kar do.'
      });
    }

    const gallery = await product.getGallery(id);
    await product.remove(id);

    await deleteImageFile(existing.ImageUrl);
    await deleteFiles(gallery.map((g) => g.ImageUrl));

    res.json({ message: 'Product delete ho gaya' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}