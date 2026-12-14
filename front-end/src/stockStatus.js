export const stockStatus = (stock) => {
  if (stock <= 0) return { label: "Out of stock", tone: "out-stock" };
  if (stock <= 5) return { label: "Critical", tone: "out-stock" };
  if (stock <= 10) return { label: "Low stock", tone: "low-stock" };
  return { label: "In stock", tone: "in-stock" };
};
