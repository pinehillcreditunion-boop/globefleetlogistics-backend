const express = require('express');
const router = express.Router();
const { connectDB, Cossignment, History } = require('../database/databaseConfig');

function renderView(res, view, data = {}) {
  return new Promise((resolve, reject) => {
    res.render(view, data, (error, html) => {
      if (error) return reject(error);
      return resolve(html);
    });
  });
}

router.post('/track', async (req, res, next) => {
  try {
    const trackingNumber = String(req.body.wpcargo_tracking_number || '').trim();
    if (!trackingNumber) {
      const html = await renderView(res, 'track-empty');
      return res.status(400).json({ ok: false, html });
    }

    await connectDB();
    const shipment = await Cossignment.findOne({
      courier_Reference_No: trackingNumber,
    }).lean();

    if (!shipment) {
      const html = await renderView(res, 'track-empty');
      return res.status(404).json({ ok: false, html });
    }

    const historys = await History.find({ cossignment: shipment._id })
      .sort({ _id: 1 })
      .lean();

    const html = await renderView(res, 'track-result', {
      cossignment: shipment,
      historys,
    });
    return res.status(200).json({ ok: true, html });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
