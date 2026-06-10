import type { LoaderFunctionArgs } from "react-router";
import db from "../db.server";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json",
};

export async function loader({ request }: LoaderFunctionArgs) {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const url = new URL(request.url);
  const shop = url.searchParams.get("shop");

  if (!shop) {
    return new Response(JSON.stringify({ error: "Missing shop parameter" }), {
      status: 400,
      headers: CORS_HEADERS,
    });
  }

  const config = await db.vistoraConfig.findUnique({ where: { shop } });

  if (!config || !config.enabled) {
    return new Response(JSON.stringify({ enabled: false }), {
      headers: { ...CORS_HEADERS, "Cache-Control": "public, max-age=30" },
    });
  }

  const payload = {
    id: config.id,
    enabled: config.enabled,
    // Content
    modalTitle: config.modalTitle,
    modalMessage: config.modalMessage,
    buttonText: config.buttonText,
    buttonUrl: config.buttonUrl,
    backgroundImage: config.backgroundImage,
    // Rules
    triggerDelay: config.triggerDelay,
    pageRules: config.pageRules,
    deviceRules: config.deviceRules,
    frequencyRules: config.frequencyRules,
    cartMinTotal: config.cartMinTotal,
    // Appearance
    accentColor: config.accentColor,
    titleColor: config.titleColor,
    titleFontSize: config.titleFontSize,
    messageColor: config.messageColor,
    messageFontSize: config.messageFontSize,
    buttonBgColor: config.buttonBgColor,
    buttonTextColor: config.buttonTextColor,
    buttonRadius: config.buttonRadius,
    // Modal panel
    modalBgColor: config.modalBgColor,
    closeIconColor: config.closeIconColor,
    closeIconBg: config.closeIconBg,
    closeIcon: config.closeIcon,
    // Pro triggers
    exitIntent: config.exitIntent,
    scrollTrigger: config.scrollTrigger,
    customCss: config.customCss,
  };

  return new Response(JSON.stringify(payload), {
    headers: { ...CORS_HEADERS, "Cache-Control": "public, max-age=30" },
  });
}
