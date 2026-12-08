export type ProductOptionForm = {
  name: string;
  values: string[];
};

export type ProductVariantForm = {
  _id?: string;
  sku: string;
  attributes: Record<string, string>;
  basePrice?: number | '';
  stock: number;
  isActive: boolean;
};

export interface ProductFormData {
  name: string;
  description: string;
  category: string;
  subCategory?: string;
  brand: string;
  basePrice: number;
  stock: number;
  minimumOrderQuantity: number;
  images: string[];
  whatsInTheBox: string[];
  aboutItem: string[];
  features: Array<{ key: string; value: string }>;
  specifications: Array<{ key: string; value: string }>;
  tags: string[];
  options: ProductOptionForm[];
  variants: ProductVariantForm[];
  shippingInfo: {
    weight: number;
    dimensions: {
      length: number;
      width: number;
      height: number;
    };
  };
  returnPolicy: {
    isReturnable: boolean;
    returnWindow: number;
    returnConditions: string[];
  };
  replacePolicy: {
    isReplaceable: boolean;
    replaceWindow: number;
    replaceConditions: string[];
  };
  isPublished: boolean;
}

export type ProductFormErrors = Partial<
  Record<keyof ProductFormData | 'shippingInfo' | 'images' | 'variants', string>
>;

/** Cartesian product of option values → variant attribute rows */
export function generateVariantMatrix(options: ProductOptionForm[]): ProductVariantForm[] {
  const cleaned = options
    .map((o) => ({
      name: o.name.trim(),
      values: [...new Set((o.values || []).map((v) => String(v).trim()).filter(Boolean))],
    }))
    .filter((o) => o.name && o.values.length > 0);

  if (cleaned.length === 0) return [];

  let combos: Record<string, string>[] = [{}];
  for (const opt of cleaned) {
    const next: Record<string, string>[] = [];
    for (const combo of combos) {
      for (const value of opt.values) {
        next.push({ ...combo, [opt.name]: value });
      }
    }
    combos = next;
  }

  return combos.map((attributes) => {
    const sku = Object.values(attributes)
      .join('-')
      .replace(/\s+/g, '')
      .toUpperCase()
      .slice(0, 40);
    return {
      sku: sku || 'SKU',
      attributes,
      basePrice: '' as const,
      stock: 0,
      isActive: true,
    };
  });
}
