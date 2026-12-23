// Single source of truth for the sizes accepted by the API.
// Must stay in sync with the CHECK constraint on product_sizes.size and with front-end/src/sizes.js.
const CLOTHING_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];
const NUMERIC_SIZES = Array.from({ length: 12 }, (_, i) => String(36 + i)); // 36 -> 47
const ALL_SIZES = [...NUMERIC_SIZES, ...CLOTHING_SIZES];

const sizeRank = (size) => ALL_SIZES.indexOf(size);
const sortSizes = (sizes) => [...sizes].sort((a, b) => sizeRank(a.size) - sizeRank(b.size));

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function validateSize(value) {
  const size = String(value ?? "").trim().toUpperCase();
  if (!ALL_SIZES.includes(size)) throw new HttpError(400, `Invalid size "${value}".`);
  return size;
}

function validateQuantity(value, { min = 0, label = "Stock" } = {}) {
  const quantity = typeof value === "string" && value.trim() === "" ? NaN : Number(value);
  if (!Number.isSafeInteger(quantity) || quantity < min) {
    throw new HttpError(400, `${label} must be a whole number of at least ${min}.`);
  }
  return quantity;
}

// Validates [{ size, stock }] and rejects empty lists and duplicates.
function validateSizesPayload(sizes) {
  if (!Array.isArray(sizes) || sizes.length === 0) {
    throw new HttpError(400, "Add at least one size with its stock quantity.");
  }
  const seen = new Set();
  return sizes.map((entry) => {
    const size = validateSize(entry?.size);
    if (seen.has(size)) throw new HttpError(400, `Size ${size} is listed more than once.`);
    seen.add(size);
    return { size, stock: validateQuantity(entry?.stock, { min: 0, label: `Stock for size ${size}` }) };
  });
}

module.exports = {
  CLOTHING_SIZES, NUMERIC_SIZES, ALL_SIZES, sortSizes,
  HttpError, validateSize, validateQuantity, validateSizesPayload
};
