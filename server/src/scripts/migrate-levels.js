import { connectDb } from '../config/db.js';
import { Product } from '../models/Product.js';

const MAP = {
  age4to6: 'level1',
  age6to8: 'level2',
  age8plus: 'level3'
};

async function run() {
  await connectDb();

  for (const [from, to] of Object.entries(MAP)) {
    const result = await Product.updateMany(
      { category: 'brain-exercise', subCategory: from },
      { $set: { subCategory: to } }
    );
    console.log(`Mapped ${from} -> ${to}: ${result.modifiedCount} product(s)`);
  }

  const remaining = await Product.countDocuments({
    category: 'brain-exercise',
    subCategory: { $in: Object.keys(MAP) }
  });
  const levels = await Product.aggregate([
    { $match: { category: 'brain-exercise' } },
    { $group: { _id: '$subCategory', count: { $sum: 1 } } },
    { $sort: { _id: 1 } }
  ]);

  console.log('Remaining age subcategories:', remaining);
  console.log('Brain-exercise counts by level:', levels);
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
