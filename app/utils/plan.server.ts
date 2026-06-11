import { authenticate, PLAN_PRO } from "../shopify.server";

export const PLAN_PREMIUM = PLAN_PRO;

const rawDev = process.env.DEVELOPER_SHOP || "";
// Normalize: strip https://, http://, trailing slashes
export const DEVELOPER_SHOP = rawDev.replace(/^https?:\/\//i, "").replace(/\/+$/, "");

export function isDeveloper(shop: string) {
  return !!DEVELOPER_SHOP && shop === DEVELOPER_SHOP;
}

export async function getIsPro(request: Request): Promise<{ isPro: boolean; shop: string }> {
  const { session, billing } = await authenticate.admin(request);
  const shop = session.shop;

  if (isDeveloper(shop)) return { isPro: true, shop };

  try {
    const { hasActivePayment } = await billing.check({ plans: [PLAN_PRO], isTest: true });
    return { isPro: hasActivePayment, shop };
  } catch {
    return { isPro: false, shop };
  }
}
