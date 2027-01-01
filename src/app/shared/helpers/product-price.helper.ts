import { ProductResult } from '@models/product';
import { ProductVariantResult } from '@models/product-variant';

type Variants = ProductVariantResult[] | null | undefined;

/** المتغير صاحب أقل سعر، وهو السعر المعروض على الكرت */
export function cheapestVariant(variants: Variants): ProductVariantResult | null {
  return (variants ?? [])
    .filter((v) => v.price > 0)
    .reduce<ProductVariantResult | null>(
      (best, v) => (!best || v.price < best.price ? v : best),
      null,
    );
}

/** نسبة الخصم على السعر المعروض، أو صفر بدون خصم */
export function discountPercent(variants: Variants): number {
  const variant = cheapestVariant(variants);
  const before = variant?.priceBeforeDiscount ?? 0;
  return variant && before > variant.price
    ? Math.round((1 - variant.price / before) * 100)
    : 0;
}

/** للمنتج سعر، لكن لا توجد قطعة متاحة من أي متغير */
export function isSoldOut(product: ProductResult): boolean {
  const priced = (product.variants ?? []).filter((v) => v.price > 0);
  return priced.length > 0 && priced.every((v) => v.availableStock <= 0);
}

/** له سعر وفيه قطعة متاحة على الأقل */
export function canBuy(product: ProductResult): boolean {
  return !!cheapestVariant(product.variants) && !isSoldOut(product);
}
