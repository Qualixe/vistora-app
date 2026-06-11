import { useEffect, useState } from "react";
import type { ActionFunctionArgs, HeadersFunction, LoaderFunctionArgs } from "react-router";
import { Link, useFetcher, useLoaderData } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { authenticate } from "../shopify.server";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { getIsPro, isDeveloper } from "../utils/plan.server";
import db from "../db.server";

// ─── Loader ────────────────────────────────────────────────────────────────

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const { isPro } = await getIsPro(request);
  const config = await db.vistoraConfig.findUnique({ where: { shop: session.shop } });
  return { config, shop: session.shop, isPro, isDev: isDeveloper(session.shop) };
};

// ─── Action ────────────────────────────────────────────────────────────────

export const action = async ({ request }: ActionFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const fd = await request.formData();
  const enabled = fd.get("enabled") === "true";
  const config = await db.vistoraConfig.upsert({
    where: { shop: session.shop },
    update: { enabled },
    create: { shop: session.shop, enabled },
  });
  return { success: true, enabled: config.enabled };
};

// ─── Stat card ─────────────────────────────────────────────────────────────

function StatCard({ icon, label, value, color }: { icon: string; label: string; value: string; color: string }) {
  return (
    <div
      style={{
        flex: "1 1 120px",
        padding: "16px",
        background: "#fff",
        border: "1px solid #e1e3e5",
        borderRadius: "12px",
        display: "flex",
        flexDirection: "column",
        gap: "8px",
      }}
    >
      <div
        style={{
          width: "36px",
          height: "36px",
          borderRadius: "10px",
          background: color + "1a",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "18px",
        }}
      >
        {icon}
      </div>
      <p style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: "#0a0a0a", letterSpacing: "-0.02em" }}>
        {value}
      </p>
      <p style={{ margin: 0, fontSize: "11px", color: "#6d7175", fontWeight: 500 }}>{label}</p>
    </div>
  );
}

// ─── Nav card ──────────────────────────────────────────────────────────────

function NavCard({ to, gradient, icon, title, description, badge }: {
  to: string; gradient: string; icon: string;
  title: string; description: string; badge?: string;
}) {
  return (
    <Link
      to={to}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        padding: "16px 18px",
        background: "#fff",
        border: "1px solid #e1e3e5",
        borderRadius: "14px",
        textDecoration: "none",
        transition: "box-shadow 0.15s",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
        <div
          style={{
            width: "44px",
            height: "44px",
            borderRadius: "12px",
            background: gradient,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "22px",
            flexShrink: 0,
          }}
        >
          {icon}
        </div>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <p style={{ margin: 0, fontSize: "14px", fontWeight: 700, color: "#0a0a0a" }}>{title}</p>
            {badge && (
              <span
                style={{
                  padding: "2px 7px",
                  background: "linear-gradient(135deg,#7c3aed,#4f46e5)",
                  borderRadius: "100px",
                  fontSize: "9px",
                  fontWeight: 800,
                  letterSpacing: "0.08em",
                  color: "#fff",
                  textTransform: "uppercase" as const,
                }}
              >
                {badge}
              </span>
            )}
          </div>
          <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#6d7175" }}>{description}</p>
        </div>
      </div>
      <span style={{ fontSize: "18px", color: "#c4cdd5" }}>›</span>
    </Link>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────

export default function Index() {
  const { config, shop, isPro, isDev } = useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof action>();
  const shopify = useAppBridge();
  const [enabled, setEnabled] = useState(config?.enabled ?? false);

  useEffect(() => {
    if (fetcher.data?.success) {
      shopify.toast.show(fetcher.data.enabled ? "Modal activated!" : "Modal deactivated.");
    }
  }, [fetcher.data, shopify]);

  function toggle() {
    const next = !enabled;
    setEnabled(next);
    fetcher.submit({ enabled: String(next) }, { method: "POST" });
  }

  const pageLabel =
    config?.pageRules === "product" ? "Product pages"
    : config?.pageRules === "collection" ? "Collection pages"
    : "All pages";
  const freqLabel =
    config?.frequencyRules === "daily" ? "Once / day"
    : config?.frequencyRules === "always" ? "Every visit"
    : "Once / session";

  return (
    <s-page heading="Vistora Dashboard">
      {/* ── Upgrade banner (free users only) ── */}
      {!isPro && !isDev && (
        <s-section heading="">
          <div style={{ display: "flex", alignItems: "center", gap: "16px", padding: "16px 20px", background: "linear-gradient(135deg,#7c3aed,#4f46e5)", borderRadius: "12px", color: "#fff" }}>
            <span style={{ fontSize: "28px", flexShrink: 0 }}>💎</span>
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontSize: "14px", fontWeight: 800 }}>You're on the Free plan</p>
              <p style={{ margin: "3px 0 0", fontSize: "12px", opacity: 0.85, lineHeight: 1.5 }}>
                Unlock full design control, smart targeting, exit intent, and more — just $2.99/month.
              </p>
            </div>
            <Link to="/app/billing" style={{ flexShrink: 0, padding: "9px 18px", background: "rgba(255,255,255,0.2)", border: "1px solid rgba(255,255,255,0.4)", color: "#fff", borderRadius: "8px", fontSize: "13px", fontWeight: 700, textDecoration: "none", whiteSpace: "nowrap" }}>
              Upgrade Now →
            </Link>
          </div>
        </s-section>
      )}

      {/* ── Status (aside) ──────────────────── */}
      <s-section slot="aside" heading="Modal Status">
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <label style={{ display: "flex", alignItems: "center", gap: "14px", cursor: "pointer", userSelect: "none" }}>
            <div
              role="switch"
              aria-checked={enabled}
              tabIndex={0}
              onClick={toggle}
              onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") toggle(); }}
              style={{
                width: "52px",
                height: "28px",
                borderRadius: "14px",
                background: enabled ? "linear-gradient(135deg,#008060,#00a37a)" : "#c4cdd5",
                position: "relative",
                cursor: "pointer",
                transition: "background 0.25s",
                flexShrink: 0,
                outline: "none",
                boxShadow: enabled ? "0 2px 8px rgba(0,128,96,0.3)" : "none",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: "4px",
                  left: enabled ? "28px" : "4px",
                  width: "20px",
                  height: "20px",
                  borderRadius: "50%",
                  background: "#fff",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
                  transition: "left 0.25s",
                }}
              />
            </div>
            <div>
              <p style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: enabled ? "#008060" : "#6d7175" }}>
                {enabled ? "Live" : "Disabled"}
              </p>
              <p style={{ margin: 0, fontSize: "12px", color: "#9ca3af" }}>
                {enabled ? "Showing to visitors" : "Hidden from visitors"}
              </p>
            </div>
          </label>

          <hr style={{ border: "none", borderTop: "1px solid #f3f4f6", margin: 0 }} />

          <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
            {[
              ["Title", config?.modalTitle || "—"],
              ["Targeting", pageLabel],
              ["Frequency", freqLabel],
              ["Delay", `${config?.triggerDelay ?? 3}s`],
            ].map(([key, val]) => (
              <div key={key} style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: "12px", color: "#9ca3af" }}>{key}</span>
                <span style={{ fontSize: "12px", fontWeight: 600, color: "#374151", maxWidth: "150px", textAlign: "right", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {val}
                </span>
              </div>
            ))}
          </div>
        </div>
      </s-section>

      {/* ── Plan badge (aside) ──────────────── */}
      <s-section slot="aside" heading="Plan">
        <div
          style={{
            padding: "18px",
            borderRadius: "12px",
            background: isPro
              ? "linear-gradient(135deg,#7c3aed,#4f46e5)"
              : "linear-gradient(135deg,#1f2937,#374151)",
            color: "#fff",
            textAlign: "center",
          }}
        >
          <p style={{ margin: 0, fontSize: "10px", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", opacity: 0.6 }}>
            Active plan
          </p>
          <p style={{ margin: "6px 0 0", fontSize: "26px", fontWeight: 900, letterSpacing: "-0.02em" }}>
            {isDev ? "Developer" : isPro ? "Premium" : "Free"}
          </p>
          {!isPro && !isDev && (
            <Link
              to="/app/billing"
              style={{
                display: "inline-block",
                marginTop: "10px",
                padding: "7px 16px",
                background: "rgba(255,255,255,0.15)",
                border: "1px solid rgba(255,255,255,0.3)",
                borderRadius: "8px",
                fontSize: "12px",
                fontWeight: 700,
                color: "#fff",
                textDecoration: "none",
              }}
            >
              Upgrade to Pro →
            </Link>
          )}
          {(isPro || isDev) && (
            <p style={{ margin: "6px 0 0", fontSize: "11px", opacity: 0.7 }}>
              {isDev ? "Full access · No billing" : "All Premium features unlocked"}
            </p>
          )}
        </div>
      </s-section>

      {/* ── Stats ───────────────────────────── */}
      <s-section heading="At a Glance">
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <StatCard icon="⚡" label="Modal status" value={enabled ? "Active" : "Inactive"} color={enabled ? "#008060" : "#9ca3af"} />
          <StatCard icon="⏱" label="Trigger delay" value={`${config?.triggerDelay ?? 3}s`} color="#7c3aed" />
          <StatCard icon="📄" label="Targeting" value={pageLabel} color="#0ea5e9" />
          <StatCard icon="🔁" label="Frequency" value={freqLabel} color="#f59e0b" />
        </div>
      </s-section>

      {/* ── Configure ───────────────────────── */}
      <s-section heading="Configure">
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <NavCard
            to="/app/design"
            gradient="linear-gradient(135deg,#7c3aed,#4f46e5)"
            icon="🎨"
            title="Design & Content"
            description="Colors, fonts, button style, background image, copy"
          />
          <NavCard
            to="/app/rules"
            gradient="linear-gradient(135deg,#0ea5e9,#0284c7)"
            icon="🎯"
            title="Targeting Rules"
            description="Delay, page, device, frequency — plus exit intent & scroll triggers"
            badge={!isPro ? "Pro triggers" : undefined}
          />
          <NavCard
            to="/app/billing"
            gradient={isPro ? "linear-gradient(135deg,#7c3aed,#4f46e5)" : "linear-gradient(135deg,#374151,#1f2937)"}
            icon={isPro ? "⚡" : "💎"}
            title={isPro ? (isDev ? "Developer Plan" : "Premium Plan") : "Upgrade to Premium"}
            description={isPro ? "All features unlocked · $2.99/mo" : "Full design, targeting, exit intent, custom CSS · $2.99/mo"}
          />
        </div>
      </s-section>

      {/* ── Setup checklist ─────────────────── */}
      <s-section heading="Setup Checklist">
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {(
            [
              ["Enable the modal toggle above", !!config?.enabled],
              ["Configure design on the Design page", !!config?.accentColor],
              ["Open Theme Customizer → App Embeds", null],
              ["Toggle Vistora Modal ON and click Save", null],
              ["Test in incognito — modal appears after delay", null],
            ] as [string, boolean | null][]
          ).map(([title, done], i) => (
            <div
              key={i}
              style={{
                display: "flex",
                gap: "12px",
                padding: "10px 14px",
                background: done ? "rgba(0,128,96,0.04)" : "#f9fafb",
                borderRadius: "10px",
                border: `1px solid ${done ? "rgba(0,128,96,0.15)" : "#e1e3e5"}`,
                alignItems: "center",
              }}
            >
              <div
                style={{
                  width: "22px",
                  height: "22px",
                  borderRadius: "50%",
                  background: done ? "#008060" : "#e1e3e5",
                  color: done ? "#fff" : "#9ca3af",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "11px",
                  fontWeight: 700,
                  flexShrink: 0,
                }}
              >
                {done ? "✓" : i + 1}
              </div>
              <span style={{ fontSize: "13px", color: done ? "#008060" : "#202223", fontWeight: done ? 600 : 400 }}>
                {title}
                {i === 2 && shop && (
                  <>
                    {" — "}
                    <a
                      href={`https://${shop}/admin/themes/current/editor?context=apps`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: "#005bd3", fontSize: "12px" }}
                    >
                      Open →
                    </a>
                  </>
                )}
              </span>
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
