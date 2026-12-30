import mongoose from 'mongoose';

export const PRODUCT_CATEGORIES = ['phonics', 'brain-exercise'];
export const BUNDLE_LEVELS = {
  level1plus2: ['level1', 'level2'],
  level1plus3: ['level1', 'level3'],
  level2plus3: ['level2', 'level3'],
  level123: ['level1', 'level2', 'level3']
};

export const SUBCATEGORY_BY_CATEGORY = {
  'brain-exercise': [
    'tryme',
    'level1',
    'level2',
    'level3',
    'level1plus2',
    'level1plus3',
    'level2plus3',
    'level123',
    'age4to6',
    'age6to8',
    'age8plus'
  ],
  phonics: ['basic', 'advanced']
};
export const PRODUCT_SUBCATEGORIES = [
  ...new Set(Object.values(SUBCATEGORY_BY_CATEGORY).flat())
];

const productSchema = new mongoose.Schema(
  {
    productCode: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    longDescription: { type: String, default: '', trim: true },
    featured: { type: Boolean, default: false, index: true },
    category: {
      type: String,
      required: true,
      trim: true,
      index: true,
      enum: PRODUCT_CATEGORIES
    },
    subCategory: {
      type: String,
      required: true,
      trim: true,
      index: true,
      enum: PRODUCT_SUBCATEGORIES
    },
    priceEUR: { type: Number, required: true, min: 0 },
    priceINR: { type: Number, required: true, min: 0 },
    originalPriceINR: { type: Number, default: 0, min: 0 },
    thumbnailUrl: { type: String, default: '' },
    pdfUrl: { type: String, default: '' },
    active: { type: Boolean, default: true, index: true },
    archived: { type: Boolean, default: false, index: true }
  },
  { timestamps: true }
);

productSchema.index({
  title: 'text',
  description: 'text',
  productCode: 'text',
  category: 'text',
  subCategory: 'text'
});
productSchema.index({ category: 1, subCategory: 1, active: 1 });

export const Product = mongoose.model('Product', productSchema);
