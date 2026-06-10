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

// ─── Action (trigger billing) ──────────────────────────────────────────────

export const action = async ({ request }: ActionFunctionArgs) => {
  const { billing, session } = await authenticate.admin(request);
  if (isDeveloper(session.shop)) return { error: "Developer shop — billing not needed." };
  await billing.request({ plan: PLAN_PRO, isTest: true, returnUrl: "/app/billing" });
  return null;
};

// ─── Features list ─────────────────────────────────────────────────────────

const FREE_FEATURES = [
  "1 active modal",
  "Full design customization",
  "Page & device targeting",
  "Session / daily frequency",
  "Trigger delay control",
  "Background image",
];

const PRO_FEATURES = [
  "Everything in Free",
  "Exit-intent trigger",
  "Scroll-depth trigger",
  "Custom CSS injection",
  '"Always" display frequency',
  "Priority email support",
  "Early access to new features",
];

// ─── Page ──────────────────────────────────────────────────────────────────

export default function BillingPage() {
  const { isPro, isDev } = useLoaderData<typeof loader>();
  const fetcher = useFetcher();
  const loading = fetcher.state !== "idle";

  return (
    <s-page heading="Plans & Billing">
      <s-section slot="aside" heading="Current Plan">
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* Badge */}
          <div
            style={{
              padding: "20px",
              borderRadius: "12px",
              background: isPro
                ? "linear-gradient(135deg,#7c3aed,#4f46e5)"
                : "linear-gradient(135deg,#374151,#1f2937)",
              color: "#fff",
              textAlign: "center",
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                opacity: 0.7,
              }}
            >
              Active Plan
            </p>
            <p
              style={{
                margin: "8px 0 0",
                fontSize: "28px",
                fontWeight: 900,
                letterSpacing: "-0.02em",
              }}
            >
              {isDev ? "Developer" : isPro ? "Pro" : "Free"}
            </p>
            {isPro && !isDev && (
              <p style={{ margin: "4px 0 0", fontSize: "12px", opacity: 0.75 }}>
                $9.99 / month
              </p>
            )}
            {isDev && (
              <p style={{ margin: "4px 0 0", fontSize: "12px", opacity: 0.75 }}>
                Full access — no billing
              </p>
            )}
          </div>

          {/* Status row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "12px 14px",
              background: isPro ? "rgba(124,58,237,0.06)" : "#f9fafb",
              border: `1px solid ${isPro ? "rgba(124,58,237,0.2)" : "#e1e3e5"}`,
              borderRadius: "10px",
            }}
          >
            <span style={{ fontSize: "20px" }}>{isPro ? "✅" : "ℹ️"}</span>
            <div>
              <p
                style={{
                  margin: 0,
                  fontSize: "13px",
                  fontWeight: 700,
                  color: isPro ? "#5b21b6" : "#374151",
                }}
              >
                {isPro ? "Pro features unlocked" : "Upgrade for more power"}
              </p>
              <p style={{ margin: 0, fontSize: "12px", color: "#6d7175" }}>
                {isPro
                  ? "Exit intent, scroll triggers, custom CSS"
                  : "Exit intent, scroll triggers, custom CSS"}
              </p>
            </div>
          </div>
        </div>
      </s-section>

      {/* ── Plan comparison ─────────────────── */}
      <s-section heading="Plans">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "16px",
          }}
        >
          {/* Free card */}
          <div
            style={{
              border: "2px solid #e1e3e5",
              borderRadius: "16px",
              padding: "24px",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              background: "#fff",
            }}
          >
            <div>
              <p
                style={{
                  margin: 0,
                  fontSize: "11px",
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: "#9ca3af",
                }}
              >
                Free
              </p>
              <p
                style={{
                  margin: "6px 0 0",
                  fontSize: "32px",
                  fontWeight: 900,
                  color: "#0a0a0a",
                  letterSpacing: "-0.03em",
                }}
              >
                $0
                <span style={{ fontSize: "14px", fontWeight: 500, color: "#9ca3af" }}>
                  /mo
                </span>
              </p>
              <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#6d7175" }}>
                Perfect to get started
              </p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", flex: 1 }}>
              {FREE_FEATURES.map((f) => (
                <div key={f} style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
                  <span style={{ color: "#008060", fontSize: "14px", flexShrink: 0, marginTop: "1px" }}>
                    ✓
                  </span>
                  <span style={{ fontSize: "13px", color: "#374151" }}>{f}</span>
                </div>
              ))}
            </div>
            <div
              style={{
                padding: "10px 16px",
                border: "1px solid #e1e3e5",
                borderRadius: "8px",
                textAlign: "center",
                fontSize: "13px",
                fontWeight: 600,
                color: "#6d7175",
                background: "#f9fafb",
              }}
            >
              {!isPro ? "Current plan" : "Downgrade"}
            </div>
          </div>

          {/* Pro card */}
          <div
            style={{
              border: "2px solid #7c3aed",
              borderRadius: "16px",
              padding: "24px",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              background: "linear-gradient(180deg,rgba(124,58,237,0.04) 0%,#fff 60%)",
              position: "relative",
              overflow: "hidden",
            }}
          >
            {/* Recommended pill */}
            <div
              style={{
                position: "absolute",
                top: "16px",
                right: "16px",
                padding: "3px 10px",
                background: "linear-gradient(135deg,#7c3aed,#4f46e5)",
                borderRadius: "100px",
                fontSize: "10px",
                fontWeight: 700,
                letterSpacing: "0.08em",
                color: "#fff",
                textTransform: "uppercase",
              }}
            >
              Popular
            </div>
            <div>
              <p
                style={{
                  margin: 0,
                  fontSize: "11px",
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: "#7c3aed",
                }}
              >
                Pro
              </p>
              <p
                style={{
                  margin: "6px 0 0",
                  fontSize: "32px",
                  fontWeight: 900,
                  color: "#0a0a0a",
                  letterSpacing: "-0.03em",
                }}
              >
                $9.99
                <span style={{ fontSize: "14px", fontWeight: 500, color: "#9ca3af" }}>
                  /mo
                </span>
              </p>
              <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#6d7175" }}>
                Everything you need to convert
              </p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", flex: 1 }}>
              {PRO_FEATURES.map((f) => (
                <div key={f} style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
                  <span style={{ color: "#7c3aed", fontSize: "14px", flexShrink: 0, marginTop: "1px" }}>
                    ✓
                  </span>
                  <span style={{ fontSize: "13px", color: "#374151" }}>{f}</span>
                </div>
              ))}
            </div>
            {!isPro && !isDev ? (
              <fetcher.Form method="POST">
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    width: "100%",
                    padding: "12px 20px",
                    background: loading
                      ? "#c4b5fd"
                      : "linear-gradient(135deg,#7c3aed,#4f46e5)",
                    color: "#fff",
                    border: "none",
                    borderRadius: "10px",
                    fontSize: "14px",
                    fontWeight: 700,
                    cursor: loading ? "wait" : "pointer",
                    transition: "opacity 0.2s",
                    fontFamily: "inherit",
                  }}
                >
                  {loading ? "Redirecting…" : "Upgrade to Pro →"}
                </button>
              </fetcher.Form>
            ) : (
              <div
                style={{
                  padding: "10px 16px",
                  background: "linear-gradient(135deg,#7c3aed,#4f46e5)",
                  borderRadius: "8px",
                  textAlign: "center",
                  fontSize: "13px",
                  fontWeight: 700,
                  color: "#fff",
                }}
              >
                {isDev ? "Developer Access ✓" : "Active ✓"}
              </div>
            )}
          </div>
        </div>

        {/* FAQ */}
        <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "24px" }}>
          {[
            ["Can I cancel anytime?", "Yes. Cancel from your Shopify admin at any time with no penalty."],
            ["Is there a trial?", "The upgrade uses Shopify's billing — test charges are $0 during development."],
            ["What happens to my modal if I downgrade?", "It keeps working, but pro-only settings (exit intent, scroll trigger, custom CSS) will be disabled."],
          ].map(([q, a]) => (
            <div
              key={q}
              style={{
                padding: "14px 16px",
                background: "#f9fafb",
                border: "1px solid #e1e3e5",
                borderRadius: "10px",
              }}
            >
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
