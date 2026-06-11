import { useEffect, useState } from "react";
import type { ActionFunctionArgs, HeadersFunction, LoaderFunctionArgs } from "react-router";
import { Link, useFetcher, useLoaderData } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { authenticate } from "../shopify.server";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { getIsPro } from "../utils/plan.server";
import db from "../db.server";

// ─── Loader ────────────────────────────────────────────────────────────────

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const { isPro } = await getIsPro(request);
  const config = await db.vistoraConfig.findUnique({ where: { shop: session.shop } });
  return { config, isPro };
};

// ─── Action ────────────────────────────────────────────────────────────────

export const action = async ({ request }: ActionFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const { isPro } = await getIsPro(request);
  const fd = await request.formData();

  // Free tier: hard-enforce limits server-side regardless of what was submitted
  const data: Record<string, unknown> = {
    triggerDelay: Math.min(isPro ? 60 : 10, Math.max(0, parseInt(String(fd.get("triggerDelay"))) || 3)),
    pageRules: isPro ? String(fd.get("pageRules") || "all") : "all",
    deviceRules: isPro ? String(fd.get("deviceRules") || "all") : "all",
    frequencyRules: isPro ? String(fd.get("frequencyRules") || "session") : "session",
    cartMinTotal: isPro && fd.get("cartMinTotal") ? parseFloat(String(fd.get("cartMinTotal"))) : null,
    exitIntent: isPro ? fd.get("exitIntent") === "true" : false,
    scrollTrigger: isPro ? Math.min(100, Math.max(0, parseInt(String(fd.get("scrollTrigger"))) || 0)) : 0,
  };

  const config = await db.vistoraConfig.upsert({
    where: { shop: session.shop },
    update: data,
    create: { shop: session.shop, ...data },
  });

  return { success: true, config };
};

// ─── Shared styles ─────────────────────────────────────────────────────────

const fieldStyle: React.CSSProperties = { display: "flex", flexDirection: "column", gap: "5px" };
const hintStyle: React.CSSProperties = { fontSize: "12px", color: "#6d7175", margin: 0 };
const inputStyle: React.CSSProperties = {
  width: "100%", padding: "8px 12px", border: "1px solid #c4cdd5", borderRadius: "8px",
  fontSize: "14px", color: "#202223", background: "#fff", boxSizing: "border-box",
  outline: "none", fontFamily: "inherit",
};
const selectStyle: React.CSSProperties = { ...inputStyle, cursor: "pointer", appearance: "auto" as React.CSSProperties["appearance"] };

// ─── Upgrade gate ──────────────────────────────────────────────────────────

function PremiumGate({ label, hint }: { label: string; hint: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", padding: "14px 16px", background: "linear-gradient(135deg,rgba(124,58,237,0.04),rgba(79,70,229,0.04))", border: "1.5px dashed #c4b5fd", borderRadius: "10px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <span style={{ fontSize: "18px" }}>🔒</span>
        <div>
          <p style={{ margin: 0, fontSize: "13px", fontWeight: 700, color: "#5b21b6" }}>{label}</p>
          <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#7c3aed", opacity: 0.8 }}>{hint}</p>
        </div>
      </div>
      <Link to="/app/billing" style={{ flexShrink: 0, padding: "7px 14px", background: "linear-gradient(135deg,#7c3aed,#4f46e5)", color: "#fff", borderRadius: "8px", fontSize: "12px", fontWeight: 700, textDecoration: "none", whiteSpace: "nowrap" }}>
        Unlock $2.99/mo
      </Link>
    </div>
  );
}

// ─── Rule card ─────────────────────────────────────────────────────────────

function RuleCard({ icon, title, description, children, locked }: {
  icon: string; title: string; description: string;
  children: React.ReactNode; locked?: boolean;
}) {
  return (
    <div style={{ border: `1px solid ${locked ? "#e9d5ff" : "#e1e3e5"}`, borderRadius: "12px", padding: "20px", display: "flex", flexDirection: "column", gap: "14px", background: locked ? "rgba(124,58,237,0.02)" : "#fff" }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
        <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: locked ? "rgba(124,58,237,0.1)" : "#f4f4f5", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", flexShrink: 0 }}>
          {icon}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <p style={{ margin: 0, fontSize: "14px", fontWeight: 700, color: "#0a0a0a" }}>{title}</p>
            {locked && (
              <span style={{ padding: "2px 7px", background: "linear-gradient(135deg,#7c3aed,#4f46e5)", borderRadius: "100px", fontSize: "9px", fontWeight: 800, letterSpacing: "0.08em", color: "#fff", textTransform: "uppercase" as const }}>
                Premium
              </span>
            )}
          </div>
          <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#6d7175" }}>{description}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────

export default function RulesPage() {
  const { config, isPro } = useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof action>();
  const shopify = useAppBridge();

  const [f, setF] = useState({
    triggerDelay: String(config?.triggerDelay ?? 3),
    pageRules: config?.pageRules ?? "all",
    deviceRules: config?.deviceRules ?? "all",
    frequencyRules: config?.frequencyRules ?? "session",
    cartMinTotal: config?.cartMinTotal != null ? String(config.cartMinTotal) : "",
    exitIntent: String(config?.exitIntent ?? false),
    scrollTrigger: String(config?.scrollTrigger ?? 0),
  });

  const isSaving = fetcher.state !== "idle";

  useEffect(() => {
    if (fetcher.data?.success) shopify.toast.show("Rules saved!");
  }, [fetcher.data, shopify]);

  function set(key: keyof typeof f, val: string) {
    setF((prev) => ({ ...prev, [key]: val }));
  }

  return (
    <s-page heading="Targeting Rules">
      <s-button slot="primary-action" // @ts-ignore
        onClick={() => fetcher.submit(f, { method: "POST" })}
        {...(isSaving ? { loading: true } : {})}>
        Save Rules
      </s-button>

      {/* ── Summary (aside) ─────────────────── */}
      <s-section slot="aside" heading="Current Rules">
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {([
            ["⏱", "Delay", `${f.triggerDelay}s`],
            ["📄", "Pages", f.pageRules === "product" ? "Product only" : f.pageRules === "collection" ? "Collection only" : "All pages"],
            ["📱", "Devices", f.deviceRules === "mobile" ? "Mobile only" : f.deviceRules === "desktop" ? "Desktop only" : "All devices"],
            ["🔁", "Frequency", f.frequencyRules === "daily" ? "Once/day" : f.frequencyRules === "always" ? "Every visit" : "Once/session"],
            ["🛒", "Cart min", f.cartMinTotal ? `$${f.cartMinTotal}` : "None"],
            ...(isPro ? [["🖱", "Exit intent", f.exitIntent === "true" ? "On" : "Off"]] : []),
            ...(isPro ? [["📜", "Scroll", f.scrollTrigger !== "0" ? `${f.scrollTrigger}%` : "Off"]] : []),
          ] as [string, string, string][]).map(([icon, key, val]) => (
            <div key={key} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px 12px", background: "#f9fafb", border: "1px solid #e1e3e5", borderRadius: "8px" }}>
              <span style={{ fontSize: "14px" }}>{icon}</span>
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontSize: "10px", color: "#9ca3af", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>{key}</p>
                <p style={{ margin: 0, fontSize: "12px", color: "#202223", fontWeight: 600 }}>{val}</p>
              </div>
            </div>
          ))}
        </div>

        {!isPro && (
          <div style={{ marginTop: "12px", padding: "10px 12px", background: "rgba(124,58,237,0.05)", border: "1px solid #e9d5ff", borderRadius: "8px" }}>
            <p style={{ margin: 0, fontSize: "11px", color: "#7c3aed", fontWeight: 600 }}>Free plan limits</p>
            <p style={{ margin: "3px 0 0", fontSize: "11px", color: "#6d7175", lineHeight: 1.5 }}>Max 10s delay · All pages · Session only</p>
            <Link to="/app/billing" style={{ display: "inline-block", marginTop: "8px", fontSize: "11px", color: "#7c3aed", fontWeight: 700, textDecoration: "none" }}>
              Upgrade to remove limits →
            </Link>
          </div>
        )}
      </s-section>

      {/* ── Upgrade banner ───────────────────── */}
      {!isPro && (
        <s-section heading="">
          <div style={{ display: "flex", alignItems: "center", gap: "16px", padding: "16px 20px", background: "linear-gradient(135deg,#7c3aed,#4f46e5)", borderRadius: "12px", color: "#fff" }}>
            <span style={{ fontSize: "28px", flexShrink: 0 }}>🎯</span>
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontSize: "14px", fontWeight: 800 }}>Unlock advanced targeting</p>
              <p style={{ margin: "3px 0 0", fontSize: "12px", opacity: 0.85, lineHeight: 1.5 }}>
                Product pages, device targeting, exit intent, scroll triggers, cart gates — $2.99/month.
              </p>
            </div>
            <Link to="/app/billing" style={{ flexShrink: 0, padding: "9px 18px", background: "rgba(255,255,255,0.2)", border: "1px solid rgba(255,255,255,0.4)", color: "#fff", borderRadius: "8px", fontSize: "13px", fontWeight: 700, textDecoration: "none", whiteSpace: "nowrap" }}>
              Upgrade →
            </Link>
          </div>
        </s-section>
      )}

      {/* ── Timing ───────────────────────────── */}
      <s-section heading="Display Timing">
        <RuleCard icon="⏱" title="Trigger Delay" description={isPro ? "Wait this long after page load before showing the modal (0–60s)." : "Free plan: maximum 10 seconds. Upgrade for delays up to 60s."}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <input type="range" min={0} max={isPro ? 30 : 10} value={Math.min(isPro ? 30 : 10, parseInt(f.triggerDelay) || 0)}
              onChange={(e) => set("triggerDelay", e.target.value)}
              style={{ flex: 1, accentColor: "#7c3aed" }} />
            <div style={{ minWidth: "56px", textAlign: "center", padding: "6px 10px", background: "#f4f4f5", borderRadius: "8px", fontSize: "14px", fontWeight: 700, color: "#0a0a0a" }}>
              {f.triggerDelay}s
            </div>
          </div>
          <div style={fieldStyle}>
            <input type="number" min={0} max={isPro ? 60 : 10} value={f.triggerDelay}
              onChange={(e) => set("triggerDelay", String(Math.min(isPro ? 60 : 10, Math.max(0, parseInt(e.target.value) || 0))))}
              style={{ ...inputStyle, maxWidth: "100px" }} />
            <p style={hintStyle}>
              {isPro ? "0 = show immediately. Max 60 seconds." : "Free plan: 0–10 seconds. Upgrade for up to 60 seconds."}
            </p>
          </div>
        </RuleCard>
      </s-section>

      {/* ── Targeting ────────────────────────── */}
      <s-section heading="Targeting">
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <RuleCard icon="📄" title="Page Targeting" description="Which storefront pages show the modal." locked={!isPro}>
            {!isPro ? (
              <PremiumGate label="Product & collection page targeting" hint="Show on specific page types to convert better." />
            ) : (
              <div style={fieldStyle}>
                <select value={f.pageRules} onChange={(e) => set("pageRules", e.target.value)} style={selectStyle}>
                  <option value="all">All pages</option>
                  <option value="product">Product pages only (/products/…)</option>
                  <option value="collection">Collection pages only (/collections/…)</option>
                </select>
              </div>
            )}
          </RuleCard>

          <RuleCard icon="📱" title="Device Targeting" description="Limit by device type." locked={!isPro}>
            {!isPro ? (
              <PremiumGate label="Mobile / desktop targeting" hint="Show only to mobile or desktop shoppers." />
            ) : (
              <div style={fieldStyle}>
                <select value={f.deviceRules} onChange={(e) => set("deviceRules", e.target.value)} style={selectStyle}>
                  <option value="all">All devices</option>
                  <option value="mobile">Mobile only (screen ≤ 768px)</option>
                  <option value="desktop">Desktop only (screen &gt; 768px)</option>
                </select>
              </div>
            )}
          </RuleCard>
        </div>
      </s-section>

      {/* ── Frequency & Cart ─────────────────── */}
      <s-section heading="Frequency & Cart">
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <RuleCard icon="🔁" title="Display Frequency" description={isPro ? "How often the same visitor sees the modal." : "Free plan: once per session only."} locked={!isPro}>
            {!isPro ? (
              <>
                <div style={{ padding: "12px", border: "2px solid #7c3aed", borderRadius: "10px", background: "rgba(124,58,237,0.04)", display: "flex", gap: "10px" }}>
                  <input type="radio" checked readOnly style={{ accentColor: "#7c3aed", marginTop: "2px" }} />
                  <div>
                    <p style={{ margin: 0, fontSize: "13px", fontWeight: 700, color: "#0a0a0a" }}>Once / Session</p>
                    <p style={{ margin: "2px 0 0", fontSize: "11px", color: "#6d7175" }}>Resets when the browser tab closes</p>
                  </div>
                </div>
                <PremiumGate label="Once per day & Always show" hint="Control frequency precisely with Premium." />
              </>
            ) : (
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {([
                  ["session", "Once / Session", "Resets when tab closes"],
                  ["daily", "Once / Day", "Resets after 24 hours"],
                  ["always", "Always", "Every page load"],
                ] as [string, string, string][]).map(([val, name, desc]) => (
                  <label key={val} style={{ flex: "1 0 130px", display: "flex", alignItems: "flex-start", gap: "10px", padding: "12px", border: `2px solid ${f.frequencyRules === val ? "#7c3aed" : "#e1e3e5"}`, borderRadius: "10px", cursor: "pointer", background: f.frequencyRules === val ? "rgba(124,58,237,0.04)" : "#fff" }}>
                    <input type="radio" name="frequencyRules" value={val} checked={f.frequencyRules === val} onChange={() => set("frequencyRules", val)} style={{ accentColor: "#7c3aed", marginTop: "2px" }} />
                    <div>
                      <p style={{ margin: 0, fontSize: "13px", fontWeight: 700, color: "#0a0a0a" }}>{name}</p>
                      <p style={{ margin: "2px 0 0", fontSize: "11px", color: "#6d7175" }}>{desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </RuleCard>

          <RuleCard icon="🛒" title="Minimum Cart Total" description="Only show when the visitor's cart reaches a target amount." locked={!isPro}>
            {!isPro ? (
              <PremiumGate label="Cart value gate" hint="Show the modal only to high-intent shoppers." />
            ) : (
              <div style={fieldStyle}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ fontSize: "16px", fontWeight: 600, color: "#6d7175" }}>$</span>
                  <input type="number" min={0} step={0.01} value={f.cartMinTotal} onChange={(e) => set("cartMinTotal", e.target.value)} placeholder="0.00 (disabled)" style={{ ...inputStyle, maxWidth: "180px" }} />
                </div>
                <p style={hintStyle}>Leave blank to show regardless of cart total.</p>
              </div>
            )}
          </RuleCard>
        </div>
      </s-section>

      {/* ── Pro Triggers ─────────────────────── */}
      <s-section heading="Advanced Triggers">
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <RuleCard icon="🖱" title="Exit Intent" description="Show the modal when the visitor's mouse moves toward closing the tab." locked={!isPro}>
            {!isPro ? (
              <PremiumGate label="Exit intent trigger" hint="Catch visitors the moment they try to leave." />
            ) : (
              <div style={{ display: "flex", gap: "10px" }}>
                {([["true", "Enabled", "Fires on exit intent"], ["false", "Disabled", "Don't use exit intent"]] as [string, string, string][]).map(([val, name, desc]) => (
                  <label key={val} style={{ flex: 1, display: "flex", alignItems: "flex-start", gap: "10px", padding: "12px", border: `2px solid ${f.exitIntent === val ? "#7c3aed" : "#e1e3e5"}`, borderRadius: "10px", cursor: "pointer", background: f.exitIntent === val ? "rgba(124,58,237,0.04)" : "#fff" }}>
                    <input type="radio" name="exitIntent" value={val} checked={f.exitIntent === val} onChange={() => set("exitIntent", val)} style={{ accentColor: "#7c3aed", marginTop: "2px" }} />
                    <div>
                      <p style={{ margin: 0, fontSize: "13px", fontWeight: 700, color: "#0a0a0a" }}>{name}</p>
                      <p style={{ margin: "2px 0 0", fontSize: "11px", color: "#6d7175" }}>{desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </RuleCard>

          <RuleCard icon="📜" title="Scroll Depth Trigger" description="Show the modal after the visitor scrolls a percentage of the page." locked={!isPro}>
            {!isPro ? (
              <PremiumGate label="Scroll depth trigger" hint="Show after the visitor has read enough to convert." />
            ) : (
              <>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <input type="range" min={0} max={100} step={5} value={f.scrollTrigger} onChange={(e) => set("scrollTrigger", e.target.value)} style={{ flex: 1, accentColor: "#7c3aed" }} />
                  <div style={{ minWidth: "64px", textAlign: "center", padding: "6px 10px", background: "#f4f4f5", borderRadius: "8px", fontSize: "14px", fontWeight: 700, color: "#0a0a0a" }}>
                    {f.scrollTrigger === "0" ? "Off" : `${f.scrollTrigger}%`}
                  </div>
                </div>
                <p style={hintStyle}>0% = disabled. Set to 50% to trigger halfway down the page.</p>
              </>
            )}
          </RuleCard>
        </div>
      </s-section>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
