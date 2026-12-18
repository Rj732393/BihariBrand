import * as shop from '../models/shopmodel.js';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Aaj + days -> { date: '2026-12-20', label: 'Sunday, 20 Dec' }
function deliveryDate(days) {
  if (days == null) return null;
  const d = new Date();
  d.setDate(d.getDate() + Number(days));
  const iso = d.toISOString().slice(0, 10);
  return { date: iso, label: DAYS[d.getDay()] + ', ' + d.getDate() + ' ' + MONTHS[d.getMonth()] };
}

function discountPercent(mrp, price) {
  mrp = Number(mrp);
  price = Number(price);
  if (!mrp || price == null || price >= mrp) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

// Database row -> customer ke liye saaf object
function shape(r) {
  const inStock = r.Price != null;
  return {
    id: r.Id,
    name: r.Name,
    slug: r.Slug,
    brand: r.Brand,
    weight: r.Weight,
    shortDescription: r.ShortDescription,
    category: { name: r.CategoryName, slug: r.CategorySlug },
    image: r.ImageUrl,
    emoji: r.Emoji,
    color1: r.Color1,
    color2: r.Color2,
    isVeg: !!r.IsVeg,
    isBestseller: !!r.IsFeatured,
    mrp: Number(r.Mrp),
    price: inStock ? Number(r.Price) : null,
    discountPercent: inStock ? discountPercent(r.Mrp, r.Price) : 0,
    inStock,
    lowStock: inStock && r.Stock < 10 ? r.Stock : null,
    returnDays: r.ReturnDays,
    codAvailable: !!r.CodAvailable,
    soldBy: inStock
      ? { sellerId: r.SellerId, shopName: r.ShopName, psId: r.PsId }
      : null,
    delivery: inStock ? deliveryDate(r.DeliveryDays) : null
  };
}

function fail(res, err) {
  console.error(err);
  res.status(500).json({ message: 'Server error' });
}

// GET /api/shop/categories
export async function categories(req, res) {
  try {
    const rows = await shop.getCategories();
    res.json(
      rows.map((c) => ({
        id: c.Id, name: c.Name, slug: c.Slug, image: c.ImageUrl, productCount: c.ProductCount
      }))
    );
  } catch (err) {
    fail(res, err);
  }
}

// GET /api/shop/home
export async function home(req, res) {
  try {
    const [cats, featured, latest] = await Promise.all([
      shop.getCategories(),
      shop.getProducts({ featured: true, limit: 12 }),
      shop.getProducts({ sort: 'new', limit: 12 })
    ]);
    res.json({
      categories: cats.map((c) => ({
        id: c.Id, name: c.Name, slug: c.Slug, image: c.ImageUrl, productCount: c.ProductCount
      })),
      featured: featured.map(shape),
      latest: latest.map(shape)
    });
  } catch (err) {
    fail(res, err);
  }
}

// GET /api/shop/products?category=&q=&sort=
export async function products(req, res) {
  try {
    const sort = ['new', 'price_asc', 'price_desc', 'name'].includes(req.query.sort)
      ? req.query.sort
      : 'new';
    const rows = await shop.getProducts({
      category: String(req.query.category || '').trim().slice(0, 50),
      q: String(req.query.q || '').trim().slice(0, 100),
      sort,
      limit: 60
    });
    res.json(rows.map(shape));
  } catch (err) {
    fail(res, err);
  }
}

// GET /api/shop/products/:slug
export async function productDetail(req, res) {
  try {
    const slug = String(req.params.slug || '').trim().slice(0, 150);
    const row = await shop.getBySlug(slug);
    if (!row) return res.status(404).json({ message: 'Product nahi mila' });

    const [gallery, sellers, similar] = await Promise.all([
      shop.getGallery(row.Id),
      shop.getSellers(row.Id),
      shop.getProducts({ category: row.CategorySlug, limit: 9 })
    ]);

    const item = shape(row);
    res.json({
      ...item,
      description: row.Description,
      highlights: row.Highlights ? row.Highlights.split('\n').filter(Boolean) : [],
      ingredients: row.Ingredients,
      shelfLife: row.ShelfLife,
      storageInfo: row.StorageInfo,
      gallery: [row.ImageUrl, ...gallery.map((g) => g.ImageUrl)].filter(Boolean),
      sellers: sellers.map((s) => ({
        psId: s.PsId,
        sellerId: s.SellerId,
        shopName: s.ShopName,
        city: s.City,
        price: Number(s.Price),
        inStock: s.Stock > 0,
        discountPercent: discountPercent(row.Mrp, s.Price),
        delivery: deliveryDate(s.DeliveryDays)
      })),
      similar: similar.filter((p) => p.Id !== row.Id).slice(0, 8).map(shape)
    });
  } catch (err) {
    fail(res, err);
  }
}