import { authenticate, PLAN_PRO } from "../shopify.server";

export const DEVELOPER_SHOP = process.env.DEVELOPER_SHOP || "";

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
