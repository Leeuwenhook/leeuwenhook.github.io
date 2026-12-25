// 代替原站只在服务器上跑的部分：数据写死在浏览器里，没有账号、购物车和下单。
// 构建脚本把这个文件拷成 src/lib/demo.ts，原来的各个模块从这里转出。
import { seedProducts } from "../../config/catalogue";
import { defaultPricing } from "../../config/pricing";
import { findUpload } from "../components/upload-field";

let variantId = 0;
export const products = seedProducts.map((p, i) => ({
  id: i + 1,
  slug: p.slug,
  name: p.name,
  type: p.type ?? "scarf",
  category: p.category,
  colour: p.colour,
  summary: p.summary,
  description: p.description,
  fabric: "twill14",
  hem: p.hem,
  active: true,
  sortOrder: i,
  createdAt: new Date(Date.UTC(2026, 10, 1 + i)),
  variants: p.variants.map((v) => ({ id: ++variantId, productId: i + 1, ...v })),
}));

export const getPricing = () => defaultPricing;
export const cartId = () => null;
export const cartCount = (_id?: unknown) => 0;
export const viewer = () => ({ customerId: null, visitorId: null });
export const currentCustomer = () => null;
export const findDesignFor = (_id: string, _who: unknown) => null;
export const findUploadFor = (id: string, _who: unknown) => {
  const u = findUpload(id);
  return u && { ...u, originalName: u.name };
};
export const siteUrl = () => "";

const NOTHING = "Design demo: there is no basket or account here, so nothing was added, saved or sent.";
const refuse = async (..._: unknown[]): Promise<{ error?: string; ok?: string; designId?: string }> => ({ error: NOTHING });
export const addProductAction = refuse;
export const designAction = refuse;
export const newsletterAction = refuse;
export const quoteAction = refuse;
