// Keep in sync with back-end/utils/sizes.js and the CHECK constraint on product_sizes.size.
export const CLOTHING_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];
export const NUMERIC_SIZES = Array.from({ length: 12 }, (_, i) => String(36 + i)); // 36 -> 47
export const ALL_SIZES = [...NUMERIC_SIZES, ...CLOTHING_SIZES];

export const sizeRank = (size) => ALL_SIZES.indexOf(size);
export const sortBySize = (items) => [...items].sort((a, b) => sizeRank(a.size) - sizeRank(b.size));
export const sumStock = (sizes) => sizes.reduce((sum, item) => sum + Number(item.stock || 0), 0);
export const availableSizes = (sizes) => sizes.filter((item) => item.stock > 0);
