import { Product, ProductCategory } from '../types/recommender';

const BASE_PRODUCTS: Array<{
  name: string;
  category: ProductCategory;
  baseQuality: number;
  popularityBias: number;
}> = [
  { name: 'LED Strip Lights', category: 'Home & Kitchen', baseQuality: 4.4, popularityBias: 0.92 },
  { name: 'Posture Corrector', category: 'Sports', baseQuality: 4.35, popularityBias: 0.88 },
  { name: 'Laptop Stand', category: 'Electronics', baseQuality: 4.3, popularityBias: 0.94 },
  { name: 'Water Bottle', category: 'Sports', baseQuality: 4.2, popularityBias: 0.9 },
  { name: 'Action Camera', category: 'Electronics', baseQuality: 3.9, popularityBias: 0.84 },
  { name: 'Air Purifier', category: 'Home & Kitchen', baseQuality: 3.85, popularityBias: 0.82 },
  { name: 'Pen Set', category: 'Books', baseQuality: 3.7, popularityBias: 0.78 },
  { name: 'Phone Stand', category: 'Electronics', baseQuality: 3.65, popularityBias: 0.86 },
  { name: 'ML Basics Book', category: 'Books', baseQuality: 4.25, popularityBias: 0.85 },
  { name: 'Calendar Organizer', category: 'Books', baseQuality: 3.6, popularityBias: 0.75 },
  { name: 'Running Shoes', category: 'Sports', baseQuality: 4.15, popularityBias: 0.98 },
  { name: 'Yoga Mat', category: 'Sports', baseQuality: 4.1, popularityBias: 0.96 },
  { name: 'Coffee Maker', category: 'Home & Kitchen', baseQuality: 4.2, popularityBias: 0.95 },
  { name: 'Protein Powder', category: 'Sports', baseQuality: 3.95, popularityBias: 0.93 },
  { name: 'Mechanical Keyboard', category: 'Electronics', baseQuality: 4.35, popularityBias: 0.91 },
  { name: 'Desk Lamp', category: 'Home & Kitchen', baseQuality: 4.0, popularityBias: 0.89 },
  { name: 'Wireless Headphones', category: 'Electronics', baseQuality: 4.25, popularityBias: 0.9 },
  { name: 'Smart Watch', category: 'Electronics', baseQuality: 3.95, popularityBias: 0.87 },
  { name: 'Phone Case', category: 'Electronics', baseQuality: 3.55, popularityBias: 0.83 },
  { name: 'HDMI Cable', category: 'Electronics', baseQuality: 3.8, popularityBias: 0.85 },
  { name: 'Noise-Cancelling Earbuds', category: 'Electronics', baseQuality: 4.3, popularityBias: 0.88 },
  { name: 'Denim Jacket', category: 'Clothing', baseQuality: 3.85, popularityBias: 0.82 },
  { name: 'Cotton Hoodie', category: 'Clothing', baseQuality: 4.05, popularityBias: 0.86 },
  { name: 'Wool Scarf', category: 'Clothing', baseQuality: 3.75, popularityBias: 0.76 },
  { name: 'Thermal Socks', category: 'Clothing', baseQuality: 3.7, popularityBias: 0.79 },
  { name: 'Athletic Shorts', category: 'Clothing', baseQuality: 3.9, popularityBias: 0.84 },
  { name: 'Deep Learning Guide', category: 'Books', baseQuality: 4.4, popularityBias: 0.81 },
  { name: 'System Design Manual', category: 'Books', baseQuality: 4.35, popularityBias: 0.83 },
  { name: 'Ceramic Pour-Over', category: 'Home & Kitchen', baseQuality: 4.1, popularityBias: 0.8 },
  { name: 'Electric Kettle', category: 'Home & Kitchen', baseQuality: 4.05, popularityBias: 0.85 },
  { name: 'Resistance Bands', category: 'Sports', baseQuality: 3.95, popularityBias: 0.87 },
  { name: 'Foam Roller', category: 'Sports', baseQuality: 3.85, popularityBias: 0.82 },
  { name: 'USB-C Hub', category: 'Electronics', baseQuality: 4.0, popularityBias: 0.86 },
  { name: 'Webcam 1080p', category: 'Electronics', baseQuality: 3.85, popularityBias: 0.81 },
  { name: 'Canvas Backpack', category: 'Clothing', baseQuality: 4.15, popularityBias: 0.85 },
  { name: 'Linen Shirt', category: 'Clothing', baseQuality: 3.8, popularityBias: 0.78 },
  { name: 'Clean Code Handbook', category: 'Books', baseQuality: 4.3, popularityBias: 0.84 },
  { name: 'Data Viz Atlas', category: 'Books', baseQuality: 4.15, popularityBias: 0.77 },
  { name: 'Cast Iron Skillet', category: 'Home & Kitchen', baseQuality: 4.25, popularityBias: 0.83 },
  { name: 'Knife Sharpener', category: 'Home & Kitchen', baseQuality: 3.9, popularityBias: 0.76 },
  { name: 'Jump Rope', category: 'Sports', baseQuality: 3.8, popularityBias: 0.81 },
  { name: 'Kettlebell 12kg', category: 'Sports', baseQuality: 4.1, popularityBias: 0.79 },
  { name: 'Bluetooth Speaker', category: 'Electronics', baseQuality: 4.05, popularityBias: 0.84 },
  { name: 'Ergonomic Mouse', category: 'Electronics', baseQuality: 4.2, popularityBias: 0.86 },
  { name: 'Fleece Pullover', category: 'Clothing', baseQuality: 3.95, popularityBias: 0.8 },
  { name: 'Baseball Cap', category: 'Clothing', baseQuality: 3.65, popularityBias: 0.75 },
  { name: 'Statistics Workbook', category: 'Books', baseQuality: 4.05, popularityBias: 0.74 },
  { name: 'Python Recipes', category: 'Books', baseQuality: 4.2, popularityBias: 0.79 },
  { name: 'Spice Rack Set', category: 'Home & Kitchen', baseQuality: 3.95, popularityBias: 0.77 },
  { name: 'French Press', category: 'Home & Kitchen', baseQuality: 4.15, popularityBias: 0.83 },
];

export function buildProductCatalog(count: number): Product[] {
  const products: Product[] = [];
  for (let i = 0; i < count; i++) {
    const base = BASE_PRODUCTS[i % BASE_PRODUCTS.length];
    const suffix = i >= BASE_PRODUCTS.length ? ` v${Math.floor(i / BASE_PRODUCTS.length) + 1}` : '';
    const num = i + 1;
    products.push({
      id: `P${String(num).padStart(3, '0')}`,
      code: `P${num}`,
      name: `${base.name}${suffix}`,
      category: base.category,
      baseQuality: base.baseQuality,
      popularityBias: base.popularityBias,
    });
  }
  return products;
}
