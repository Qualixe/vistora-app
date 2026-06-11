import type { ActionFunctionArgs, HeadersFunction, LoaderFunctionArgs } from "react-router";
import { useFetcher, useLoaderData } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate, PLAN_PRO } from "../shopify.server";
import { getIsPro, isDeveloper } from "../utils/plan.server";

// ─── Loader ────────────────────────────────────────────────────────────────

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { isPro, shop } = await getIsPro(request);
  return { isPro, isDev: isDeveloper(shop), shop };
};

// ─── Action ────────────────────────────────────────────────────────────────

export const action = async ({ request }: ActionFunctionArgs) => {
  const { billing, session } = await authenticate.admin(request);
  if (isDeveloper(session.shop)) return { error: "Developer shop — billing not needed." };
  await billing.request({ plan: PLAN_PRO, isTest: true, returnUrl: "/app/billing" });
  return null;
};

// ─── Feature lists ─────────────────────────────────────────────────────────

const FREE_FEATURES = [
  "1 active modal",
  "Modal title, message & button",
  "Button color picker",
  "Show on all pages",
  "Trigger delay (0–10 seconds)",
  "Once per session frequency",
];

const PREMIUM_FEATURES = [
  "Everything in Free",
  "Full design: title/message color & size",
  "Button text color & border radius",
  "Accent color & content panel background",
  "Background image (left panel)",
  "Close button style & colors",
  "Product & collection page targeting",
  "Mobile / desktop device targeting",
  "Trigger delay up to 60 seconds",
  "Once per day & always-show frequency",
  "Minimum cart total gate",
  "Exit intent trigger",
  "Scroll depth trigger",
  "Custom CSS injection",
  "Priority email support",
  "Early access to new features",
];

const COMING_SOON = [
  "Analytics dashboard",
  "A/B testing",
  "Email capture form",
  "Multiple modals",
  'Remove "Powered by Vistora" branding',
];

// ─── Page ──────────────────────────────────────────────────────────────────

export default function BillingPage() {
  const { isPro, isDev } = useLoaderData<typeof loader>();
  const fetcher = useFetcher();
  const loading = fetcher.state !== "idle";

  return (
    <s-page heading="Plans & Billing">
      {/* ── Current plan (aside) ─────────────── */}
      <s-section slot="aside" heading="Your Plan">
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div style={{ padding: "20px", borderRadius: "12px", background: isPro ? "linear-gradient(135deg,#7c3aed,#4f46e5)" : "linear-gradient(135deg,#374151,#1f2937)", color: "#fff", textAlign: "center" }}>
            <p style={{ margin: 0, fontSize: "10px", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", opacity: 0.65 }}>Active plan</p>
            <p style={{ margin: "8px 0 0", fontSize: "28px", fontWeight: 900, letterSpacing: "-0.02em" }}>
              {isDev ? "Developer" : isPro ? "Premium" : "Free"}
            </p>
            {isPro && !isDev && <p style={{ margin: "4px 0 0", fontSize: "12px", opacity: 0.75 }}>$2.99 / month</p>}
            {isDev && <p style={{ margin: "4px 0 0", fontSize: "12px", opacity: 0.75 }}>Full access · No billing</p>}
          </div>

          <div style={{ padding: "12px 14px", background: isPro ? "rgba(124,58,237,0.06)" : "#f9fafb", border: `1px solid ${isPro ? "rgba(124,58,237,0.2)" : "#e1e3e5"}`, borderRadius: "10px" }}>
            <p style={{ margin: 0, fontSize: "13px", fontWeight: 700, color: isPro ? "#5b21b6" : "#374151" }}>
              {isPro ? "All features unlocked ✓" : "Limited to free plan features"}
            </p>
            <p style={{ margin: "3px 0 0", fontSize: "12px", color: "#6d7175", lineHeight: 1.5 }}>
              {isPro ? "Full design, targeting, exit intent, custom CSS and more." : "Upgrade to unlock design, targeting, exit intent, and more."}
            </p>
          </div>

          {!isPro && !isDev && (
            <div style={{ padding: "12px 14px", background: "#fffbeb", border: "1px solid #fde68a", borderRadius: "10px" }}>
              <p style={{ margin: 0, fontSize: "12px", color: "#92400e", fontWeight: 600 }}>Why upgrade?</p>
              <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#78350f", lineHeight: 1.6 }}>
                At $2.99/month, Vistora Premium pays for itself with a single recovered sale.
              </p>
            </div>
          )}
        </div>
      </s-section>

      {/* ── Plan comparison ─────────────────── */}
      <s-section heading="Plans">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
          {/* Free card */}
          <div style={{ border: "2px solid #e1e3e5", borderRadius: "16px", padding: "24px", display: "flex", flexDirection: "column", gap: "16px", background: "#fff" }}>
            <div>
              <p style={{ margin: 0, fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#9ca3af" }}>Free</p>
              <p style={{ margin: "6px 0 0", fontSize: "32px", fontWeight: 900, color: "#0a0a0a", letterSpacing: "-0.03em" }}>
                $0<span style={{ fontSize: "14px", fontWeight: 500, color: "#9ca3af" }}>/mo</span>
              </p>
              <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#6d7175" }}>Essentials only</p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", flex: 1 }}>
              {FREE_FEATURES.map((feat) => (
                <div key={feat} style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
                  <span style={{ color: "#008060", fontSize: "14px", flexShrink: 0, marginTop: "1px" }}>✓</span>
                  <span style={{ fontSize: "13px", color: "#374151" }}>{feat}</span>
                </div>
              ))}
            </div>
            <div style={{ padding: "10px 16px", border: "1px solid #e1e3e5", borderRadius: "8px", textAlign: "center", fontSize: "13px", fontWeight: 600, color: "#6d7175", background: "#f9fafb" }}>
              {!isPro ? "Current plan" : "Downgraded"}
            </div>
          </div>

          {/* Premium card */}
          <div style={{ border: "2px solid #7c3aed", borderRadius: "16px", padding: "24px", display: "flex", flexDirection: "column", gap: "16px", background: "linear-gradient(180deg,rgba(124,58,237,0.04) 0%,#fff 50%)", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: "16px", right: "16px", padding: "3px 10px", background: "linear-gradient(135deg,#7c3aed,#4f46e5)", borderRadius: "100px", fontSize: "10px", fontWeight: 700, letterSpacing: "0.08em", color: "#fff", textTransform: "uppercase" }}>
              Best value
            </div>
            <div>
              <p style={{ margin: 0, fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#7c3aed" }}>Premium</p>
              <p style={{ margin: "6px 0 0", fontSize: "32px", fontWeight: 900, color: "#0a0a0a", letterSpacing: "-0.03em" }}>
                $2.99<span style={{ fontSize: "14px", fontWeight: 500, color: "#9ca3af" }}>/mo</span>
              </p>
              <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#6d7175" }}>Full control. Cancel anytime.</p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", flex: 1 }}>
              {PREMIUM_FEATURES.map((feat) => (
                <div key={feat} style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
                  <span style={{ color: "#7c3aed", fontSize: "14px", flexShrink: 0, marginTop: "1px" }}>✓</span>
                  <span style={{ fontSize: "13px", color: "#374151" }}>{feat}</span>
                </div>
              ))}
              <div style={{ height: "1px", background: "#e9d5ff", margin: "4px 0" }} />
              {COMING_SOON.map((feat) => (
                <div key={feat} style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
                  <span style={{ color: "#c4b5fd", fontSize: "14px", flexShrink: 0, marginTop: "1px" }}>◌</span>
                  <span style={{ fontSize: "12px", color: "#9ca3af" }}>{feat} <span style={{ fontSize: "10px", background: "#f3f4f6", padding: "1px 5px", borderRadius: "4px" }}>Soon</span></span>
                </div>
              ))}
            </div>

            {!isPro && !isDev ? (
              <fetcher.Form method="POST">
                <button type="submit" disabled={loading} style={{ width: "100%", padding: "13px 20px", background: loading ? "#c4b5fd" : "linear-gradient(135deg,#7c3aed,#4f46e5)", color: "#fff", border: "none", borderRadius: "10px", fontSize: "15px", fontWeight: 800, cursor: loading ? "wait" : "pointer", fontFamily: "inherit", boxShadow: "0 4px 14px rgba(124,58,237,0.35)", letterSpacing: "-0.01em" }}>
                  {loading ? "Redirecting…" : "Upgrade to Premium →"}
                </button>
              </fetcher.Form>
            ) : (
              <div style={{ padding: "13px 16px", background: "linear-gradient(135deg,#7c3aed,#4f46e5)", borderRadius: "10px", textAlign: "center", fontSize: "14px", fontWeight: 800, color: "#fff" }}>
                {isDev ? "Developer Access ✓" : "Premium Active ✓"}
              </div>
            )}
          </div>
        </div>

        {/* FAQ */}
        <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "24px" }}>
          <p style={{ margin: "0 0 4px", fontSize: "13px", fontWeight: 700, color: "#0a0a0a" }}>FAQ</p>
          {[
            ["Can I cancel anytime?", "Yes — cancel from your Shopify admin at any time with no penalty or lock-in."],
            ["Is there a free trial?", "You can try the free plan as long as you like. The upgrade uses Shopify's billing system (test charges are $0 during development)."],
            ["What happens if I downgrade?", "Your modal keeps running, but Premium-only settings (exit intent, scroll trigger, advanced targeting, custom CSS) will be ignored until you re-upgrade."],
            ["Will this slow down my store?", "No. Vistora loads a single lightweight JS file (~5KB) via CDN. Zero impact on page speed."],
          ].map(([q, a]) => (
            <div key={q as string} style={{ padding: "14px 16px", background: "#f9fafb", border: "1px solid #e1e3e5", borderRadius: "10px" }}>
              <p style={{ margin: 0, fontSize: "13px", fontWeight: 700, color: "#202223" }}>{q}</p>
              <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#6d7175", lineHeight: 1.6 }}>{a}</p>
            </div>
          ))}
        </div>
      </s-section>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
