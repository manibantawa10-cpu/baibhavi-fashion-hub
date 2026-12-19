// Product.price is always the amount charged. Original price is display-only.
// Keep this guard even for historical or manually edited database records.
export function getDiscount(price: number, originalPrice?: number | null) {
  if (
    !Number.isInteger(price) || price < 1 ||
    typeof originalPrice !== 'number' || !Number.isInteger(originalPrice) ||
    originalPrice <= price
  ) return null;

  return {
    originalPrice,
    saving: originalPrice - price,
    percentage: Math.floor((originalPrice - price) * 100 / originalPrice),
  };
}
