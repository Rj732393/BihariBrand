import { getSettings, saveSettings, DEFAULTS } from '../models/settingsmodel.js';

export async function read(req, res) {
  try { res.json(await getSettings()); }
  catch (err) { console.error(err); res.status(500).json({ message: 'Server error' }); }
}

export async function update(req, res) {
  try {
    const body = req.body || {};
    // Sirf jaane-pehchane sections save honge
    const clean = Object.fromEntries(Object.keys(DEFAULTS).filter((k) => k in body).map((k) => [k, body[k]]));
    await saveSettings(clean);
    res.json(await getSettings());
  } catch (err) { console.error(err); res.status(500).json({ message: 'Settings save nahi hui' }); }
}
