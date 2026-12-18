import * as seller from '../models/sellermodel.js';

const clean = (v) => String(v ?? '').trim();
const orNull = (v) => (v === '' ? null : v);

// Form ka data check karo. Galti ho to { error }, sahi ho to { data }
function validate(body) {
  const name = clean(body.name);
  const shopName = clean(body.shopName);
  const phone = clean(body.phone).replace(/\s+/g, '');
  const email = clean(body.email).toLowerCase();
  const address = clean(body.address);
  const city = clean(body.city);
  const state = clean(body.state);
  const pincode = clean(body.pincode);
  const gstNumber = clean(body.gstNumber).toUpperCase();
  
  const commissionRaw = clean(body.commissionPercent);
  const commissionPercent =
    commissionRaw === '' ? 0 : Math.round(Number(commissionRaw) * 100) / 100;
  const isActive = !(body.isActive === false || body.isActive === 'false');

  if (!name) return { error: 'Seller ka naam likho' };
  if (name.length > 100) return { error: 'Naam 100 characters se chhota rakho' };

  if (!shopName) return { error: 'Shop ka naam likho' };  if (shopName.length > 150) return { error: 'Shop ka naam 150 characters se chhota rakho' };

  if (!/^[6-9]\d{9}$/.test(phone)) {
    return { error: 'Phone number 10 digit ka hona chahiye (6-9 se shuru)' };
  }

  if (email) {
    if (email.length > 150) return { error: 'Email bahut lamba hai' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { error: 'Email sahi format me likho' };
    }
  }

  if (address.length > 300) return { error: 'Address 300 characters se chhota rakho' };
  if (city.length > 100) return { error: 'City ka naam bahut lamba hai' };
  if (state.length > 100) return { error: 'State ka naam bahut lamba hai' };

  if (pincode && !/^\d{6}$/.test(pincode)) {
    return { error: 'Pincode 6 digit ka hona chahiye' };
  }

  if (gstNumber && !/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gstNumber)) {
    return { error: 'GST number sahi format me likho (15 characters)' };
  }

  if (
    !Number.isFinite(commissionPercent) ||
    commissionPercent < 0 ||
    commissionPercent > 100
  ) {
    return { error: 'Commission 0 se 100 ke beech me rakho' };
  }

  return {
    data: {
      name,
      shopName,
      phone,
      email: orNull(email),
      address: orNull(address),
      city: orNull(city),
      state: orNull(state),
      pincode: orNull(pincode),
      gstNumber: orNull(gstNumber),
      commissionPercent,
      isActive
    }
  };
}

// GET /api/admin/sellers
export async function list(req, res) {
  try {
    res.json(await seller.getAll());
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

// POST /api/admin/sellers
export async function create(req, res) {
  try {
    const { error, data } = validate(req.body || {});
    if (error) return res.status(400).json({ message: error });

    const id = await seller.create(data);
    res.status(201).json({ id, message: 'Seller add ho gaya' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

// PUT /api/admin/sellers/:id
export async function update(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (!id) return res.status(400).json({ message: 'Galat id' });

    const existing = await seller.getById(id);
    if (!existing) return res.status(404).json({ message: 'Seller nahi mila' });

    const { error, data } = validate(req.body || {});
    if (error) return res.status(400).json({ message: error });

    await seller.update(id, data);
    res.json({ message: 'Seller update ho gaya' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

// DELETE /api/admin/sellers/:id
export async function remove(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (!id) return res.status(400).json({ message: 'Galat id' });

    const existing = await seller.getById(id);
    if (!existing) return res.status(404).json({ message: 'Seller nahi mila' });

    const links = await seller.countLinks(id);
    if (links.orders > 0) {
      return res.status(409).json({
        message:
          'Is seller ke ' + links.orders + ' order item(s) hain. Purana record bachana zaroori hai, isliye delete nahi hoga. Seller ko Inactive kar do.'
      });
    }
    if (links.products > 0) {
      return res.status(409).json({
        message:
          'Is seller ke ' + links.products + ' product(s) jude hain. Pehle unhe hatao, ya seller ko Inactive kar do.'
      });
    }

    await seller.remove(id);
    res.json({ message: 'Seller delete ho gaya' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}