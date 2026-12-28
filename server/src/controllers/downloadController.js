import { createRequire } from 'node:module';
import { Order } from '../models/Order.js';

const require = createRequire(import.meta.url);
const archiver = require('archiver');
import { Product, BUNDLE_LEVELS } from '../models/Product.js';
import { DownloadEvent } from '../models/DownloadEvent.js';
import { signedPdfUrl } from '../config/cloudinary.js';
import { bumpAnalytics } from '../utils/analytics.js';
import { verifyDownloadToken } from '../utils/downloadToken.js';
import { env } from '../config/env.js';

async function filesForProduct(product) {
  const levels = BUNDLE_LEVELS[product.subCategory];
  if (!levels) {
    if (!product.pdfUrl) return [];
    return [
      {
        url: signedPdfUrl(product.pdfUrl),
        sourceUrl: product.pdfUrl,
        fileName: `${product.productCode}.pdf`,
        title: product.title,
        productId: product._id,
        productCode: product.productCode
      }
    ];
  }

  const parts = await Product.find({
    category: product.category || 'brain-exercise',
    subCategory: { $in: levels },
    archived: { $ne: true }
  });
  const byLevel = new Map(parts.map((item) => [item.subCategory, item]));
  const files = levels
    .map((level) => byLevel.get(level))
    .filter((item) => item?.pdfUrl)
    .map((item) => ({
      url: signedPdfUrl(item.pdfUrl),
      sourceUrl: item.pdfUrl,
      fileName: `${item.productCode}.pdf`,
      title: item.title,
      productId: item._id,
      productCode: item.productCode
    }));
  if (files.length < levels.length) {
    const missing = levels.filter((level) => !byLevel.get(level)?.pdfUrl);
    console.warn('[download] offer pack missing PDFs', {
      pack: product.subCategory,
      missing
    });
  }
  return files;
}

export async function downloadPdf(req, res, next) {
  try {
    const payload = verifyDownloadToken(req.params.token);
    const order = await Order.findOne({
      orderId: payload.orderId,
      paymentStatus: 'paid'
    });
    if (!order) {
      return res.status(403).json({ message: 'Order is not available for download' });
    }

    const product = await Product.findById(order.productId);
    if (!product) {
      return res.status(404).json({ message: 'PDF is not available yet' });
    }

    const files = await filesForProduct(product);
    if (!files.length) {
      return res.status(404).json({ message: 'PDF is not available yet' });
    }

    if (String(req.query.format || '') === 'zip' && files.length > 1) {
      order.downloadCount += 1;
      await order.save();
      await bumpAnalytics(product._id, 'downloads');
      await DownloadEvent.create({
        orderId: order.orderId,
        productId: product._id,
        productCode: product.productCode,
        productTitle: product.title,
        category: product.category || '',
        customerEmail: order.customerEmail
      });
      const zipName = `${String(product.productCode || 'workbooks').replace(/[^\w.-]+/g, '_')}.zip`;
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="${zipName}"`);
      const archive = archiver('zip', { zlib: { level: 9 } });
      archive.on('error', (error) => next(error));
      archive.pipe(res);
      for (const file of files) {
        const response = await fetch(file.sourceUrl || file.url);
        if (!response.ok) continue;
        archive.append(Buffer.from(await response.arrayBuffer()), { name: file.fileName });
      }
      await archive.finalize();
      return;
    }

    order.downloadCount += 1;
    await order.save();
    await bumpAnalytics(product._id, 'downloads');
    await DownloadEvent.create({
      orderId: order.orderId,
      productId: product._id,
      productCode: product.productCode,
      productTitle: product.title,
      category: product.category || '',
      customerEmail: order.customerEmail
    });

    res.json({
      url: files[0].url,
      fileName: files[0].fileName,
      title: product.title,
      downloadCount: order.downloadCount,
      files
    });
  } catch (error) {
    console.warn('[download] 401 from server/src/controllers/downloadController.js (JWT download token, not Razorpay verify)', {
      original: error.message
    });
    error.details = env.isDev ? { original: error.message, file: 'server/src/controllers/downloadController.js' } : undefined;
    error.status = 401;
    error.message = 'Invalid or expired download link';
    next(error);
  }
}
