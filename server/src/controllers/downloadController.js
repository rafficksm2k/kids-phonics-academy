import { createRequire } from 'node:module';
import { Order } from '../models/Order.js';
import { Product, BUNDLE_LEVELS } from '../models/Product.js';
import { DownloadEvent } from '../models/DownloadEvent.js';
import { signedPdfUrl } from '../config/cloudinary.js';
import { bumpAnalytics } from '../utils/analytics.js';
import { verifyDownloadToken } from '../utils/downloadToken.js';
import { env } from '../config/env.js';

const require = createRequire(import.meta.url);
const JSZip = require('jszip');

async function filesForProduct(product) {
  const levels = BUNDLE_LEVELS[product.subCategory];
  if (!levels) {
    if (!product.pdfUrl) return [];
    return [
      {
        url: signedPdfUrl(product.pdfUrl),
        sourceUrl: product.pdfUrl,
        fileName: `${product.productCode}.pdf`,
        title: product.title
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
      title: item.title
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

async function fetchPdfBuffer(file) {
  const urls = [file.sourceUrl, file.url].filter(Boolean);
  for (const url of urls) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        return Buffer.from(await response.arrayBuffer());
      }
      console.warn('[download] PDF fetch failed', url, response.status);
    } catch (error) {
      console.warn('[download] PDF fetch error', url, error.message);
    }
  }
  return null;
}

async function recordDownload(order, product) {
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
      const zip = new JSZip();
      let added = 0;
      for (const file of files) {
        const buffer = await fetchPdfBuffer(file);
        if (!buffer) continue;
        const name = `${added + 1}-${file.fileName}`;
        zip.file(name, buffer);
        added += 1;
      }
      if (!added) {
        return res.status(502).json({
          message: 'Could not fetch the PDFs for this pack. Use the individual download buttons.'
        });
      }
      const zipBuffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
      await recordDownload(order, product);
      const zipName = `${String(product.productCode || 'workbooks').replace(/[^\w.-]+/g, '_')}.zip`;
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="${zipName}"`);
      res.setHeader('Content-Length', String(zipBuffer.length));
      return res.end(zipBuffer);
    }

    await recordDownload(order, product);
    res.json({
      url: files[0].url,
      fileName: files[0].fileName,
      title: product.title,
      downloadCount: order.downloadCount,
      files
    });
  } catch (error) {
    const jwtError = error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError';
    console.warn('[download] failed', { original: error.message, jwtError });
    if (res.headersSent) return;
    if (jwtError) {
      error.status = 401;
      error.message = 'Invalid or expired download link';
      error.details = env.isDev ? { original: error.message } : undefined;
    }
    next(error);
  }
}
