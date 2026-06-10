import { useEffect, useState } from "react";
import type {
  ActionFunctionArgs,
  HeadersFunction,
  LoaderFunctionArgs,
} from "react-router";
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
  const config = await db.vistoraConfig.findUnique({
    where: { shop: session.shop },
  });
  return { config, isPro };
};

// ─── Action ────────────────────────────────────────────────────────────────

export const action = async ({ request }: ActionFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const fd = await request.formData();

  const data = {
    modalTitle: String(fd.get("modalTitle") || "Welcome!"),
    modalMessage: String(fd.get("modalMessage") || ""),
    buttonText: String(fd.get("buttonText") || "Get Offer"),
    buttonUrl: String(fd.get("buttonUrl") || ""),
    backgroundImage: String(fd.get("backgroundImage") || ""),
    accentColor: String(fd.get("accentColor") || "#7c3aed"),
    titleColor: String(fd.get("titleColor") || "#0a0a0a"),
    titleFontSize: Math.min(48, Math.max(12, parseInt(String(fd.get("titleFontSize"))) || 24)),
    messageColor: String(fd.get("messageColor") || "#52525b"),
    messageFontSize: Math.min(24, Math.max(10, parseInt(String(fd.get("messageFontSize"))) || 14)),
    buttonBgColor: String(fd.get("buttonBgColor") || "#111111"),
    buttonTextColor: String(fd.get("buttonTextColor") || "#ffffff"),
    buttonRadius: Math.min(50, Math.max(0, parseInt(String(fd.get("buttonRadius"))) || 10)),
    modalBgColor: String(fd.get("modalBgColor") || "#ffffff"),
    closeIconColor: String(fd.get("closeIconColor") || "#71717a"),
    closeIconBg: String(fd.get("closeIconBg") || "#f4f4f5"),
    closeIcon: String(fd.get("closeIcon") || "times"),
    customCss: String(fd.get("customCss") || ""),
  };

  const config = await db.vistoraConfig.upsert({
    where: { shop: session.shop },
    update: data,
    create: { shop: session.shop, ...data },
  });

  return { success: true, config };
};

// ─── Shared styles ─────────────────────────────────────────────────────────

const fieldStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "5px",
};

const labelStyle: React.CSSProperties = {
  fontSize: "13px",
  fontWeight: 600,
  color: "#202223",
};

const hintStyle: React.CSSProperties = {
  fontSize: "12px",
  color: "#6d7175",
  margin: 0,
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "8px 12px",
  border: "1px solid #c4cdd5",
  borderRadius: "8px",
  fontSize: "14px",
  color: "#202223",
  background: "#fff",
  boxSizing: "border-box",
  outline: "none",
  fontFamily: "inherit",
  transition: "border-color 0.15s",
};

const colorRowStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
};

// ─── Live Preview ───────────────────────────────────────────────────────────

const CLOSE_ICONS: Record<string, string> = {
  times: "×",
  cross: "✕",
  bold: "✖",
  thin: "✗",
};

function LivePreview({
  f,
}: {
  f: {
    modalTitle: string;
    modalMessage: string;
    buttonText: string;
    backgroundImage: string;
    accentColor: string;
    titleColor: string;
    titleFontSize: string;
    messageColor: string;
    messageFontSize: string;
    buttonBgColor: string;
    buttonTextColor: string;
    buttonRadius: string;
    modalBgColor: string;
    closeIconColor: string;
    closeIconBg: string;
    closeIcon: string;
  };
}) {
  return (
    <div>
      <p
        style={{
          fontSize: "11px",
          fontWeight: 700,
          letterSpacing: "0.07em",
          textTransform: "uppercase",
          color: "#9ca3af",
          margin: "0 0 10px",
        }}
      >
        Live Preview
      </p>
      <div
        style={{
          display: "flex",
          borderRadius: "12px",
          overflow: "hidden",
          boxShadow: "0 16px 48px rgba(0,0,0,0.25)",
          minHeight: "200px",
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        }}
      >
        {/* Left image panel */}
        <div
          style={{
            flex: "0 0 38%",
            background: f.backgroundImage
              ? `url(${f.backgroundImage}) center/cover no-repeat`
              : "linear-gradient(145deg, #0f0c29 0%, #302b63 55%, #24243e 100%)",
            position: "relative",
            display: "flex",
            alignItems: "flex-end",
            padding: "14px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 60%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: "-30px",
              right: "-30px",
              width: "90px",
              height: "90px",
              borderRadius: "50%",
              background: "rgba(255,255,255,0.05)",
            }}
          />
          <div
            style={{
              position: "relative",
              zIndex: 1,
              display: "inline-block",
              padding: "3px 8px",
              background: "rgba(255,255,255,0.12)",
              border: "1px solid rgba(255,255,255,0.2)",
              borderRadius: "100px",
              fontSize: "8px",
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: "rgba(255,255,255,0.9)",
            }}
          >
            ✦ EXCLUSIVE OFFER
          </div>
        </div>

        {/* Right content panel */}
        <div
          style={{
            flex: 1,
            background: f.modalBgColor || "#ffffff",
            padding: "20px 18px 16px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: "8px",
              right: "10px",
              width: "20px",
              height: "20px",
              borderRadius: "50%",
              background: f.closeIconBg || "#f4f4f5",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "12px",
              color: f.closeIconColor || "#71717a",
            }}
          >
            {CLOSE_ICONS[f.closeIcon] || "×"}
          </div>
          <div
            style={{
              width: "24px",
              height: "2px",
              background: `linear-gradient(90deg, ${f.accentColor}, ${f.accentColor}99)`,
              borderRadius: "2px",
              marginBottom: "8px",
            }}
          />
          <h3
            style={{
              margin: "0 0 6px",
              fontSize: `${Math.max(12, parseInt(f.titleFontSize || "24") * 0.55)}px`,
              fontWeight: 800,
              color: f.titleColor,
              lineHeight: 1.2,
              letterSpacing: "-0.02em",
              paddingRight: "24px",
            }}
          >
            {f.modalTitle || "Modal Title"}
          </h3>
          <p
            style={{
              margin: "0 0 12px",
              fontSize: `${Math.max(9, parseInt(f.messageFontSize || "14") * 0.75)}px`,
              color: f.messageColor,
              lineHeight: 1.6,
            }}
          >
            {f.modalMessage || "Your message will appear here."}
          </p>
          <div
            style={{
              display: "block",
              padding: "7px 12px",
              background: f.buttonBgColor,
              color: f.buttonTextColor,
              borderRadius: `${Math.min(50, parseInt(f.buttonRadius || "10") * 0.6)}px`,
              fontSize: "11px",
              fontWeight: 700,
              textAlign: "center",
            }}
          >
            {f.buttonText || "Button"}
          </div>
          <p
            style={{
              margin: "6px 0 0",
              fontSize: "9px",
              color: "#a1a1aa",
              textAlign: "center",
            }}
          >
            No thanks
          </p>
        </div>
      </div>
      <p
        style={{
          margin: "8px 0 0",
          fontSize: "11px",
          color: "#9ca3af",
        }}
      >
        Updates as you type. Actual modal appears over your storefront.
      </p>
    </div>
  );
}

// ─── Page Component ────────────────────────────────────────────────────────

export default function DesignPage() {
  const { config, isPro } = useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof action>();
  const shopify = useAppBridge();

  const [f, setF] = useState({
    modalTitle: config?.modalTitle ?? "Welcome!",
    modalMessage: config?.modalMessage ?? "Don't miss out on our special offer!",
    buttonText: config?.buttonText ?? "Get Offer",
    buttonUrl: config?.buttonUrl ?? "",
    backgroundImage: config?.backgroundImage ?? "",
    accentColor: config?.accentColor ?? "#7c3aed",
    titleColor: config?.titleColor ?? "#0a0a0a",
    titleFontSize: String(config?.titleFontSize ?? 24),
    messageColor: config?.messageColor ?? "#52525b",
    messageFontSize: String(config?.messageFontSize ?? 14),
    buttonBgColor: config?.buttonBgColor ?? "#111111",
    buttonTextColor: config?.buttonTextColor ?? "#ffffff",
    buttonRadius: String(config?.buttonRadius ?? 10),
    modalBgColor: config?.modalBgColor ?? "#ffffff",
    closeIconColor: config?.closeIconColor ?? "#71717a",
    closeIconBg: config?.closeIconBg ?? "#f4f4f5",
    closeIcon: config?.closeIcon ?? "times",
    customCss: config?.customCss ?? "",
  });

  const isSaving = fetcher.state !== "idle";

  useEffect(() => {
    if (fetcher.data?.success) {
      shopify.toast.show("Design saved!");
    }
  }, [fetcher.data, shopify]);

  function set(key: keyof typeof f, val: string) {
    setF((prev) => ({ ...prev, [key]: val }));
  }

  function save() {
    fetcher.submit(f, { method: "POST" });
  }

  return (
    <s-page heading="Design & Content">
      <s-button
        slot="primary-action"
        // @ts-ignore
        onClick={save}
        {...(isSaving ? { loading: true } : {})}
      >
        Save Design
      </s-button>

      {/* ── Live preview (aside) ─────────────── */}
      <s-section slot="aside" heading="Preview">
        <LivePreview f={f} />
      </s-section>

      {/* ── Modal Content ────────────────────── */}
      <s-section heading="Modal Content">
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={fieldStyle}>
            <span style={labelStyle}>Modal Title</span>
            <input
              type="text"
              value={f.modalTitle}
              onChange={(e) => set("modalTitle", e.target.value)}
              placeholder="e.g., Special Offer Just for You"
              maxLength={80}
              style={inputStyle}
            />
          </div>

          <div style={fieldStyle}>
            <span style={labelStyle}>Modal Message</span>
            <textarea
              value={f.modalMessage}
              onChange={(e) => set("modalMessage", e.target.value)}
              placeholder="Describe your offer or announcement..."
              rows={3}
              maxLength={300}
              style={{ ...inputStyle, resize: "vertical", minHeight: "76px" }}
            />
            <p style={hintStyle}>{f.modalMessage.length}/300 characters</p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "14px",
            }}
          >
            <div style={fieldStyle}>
              <span style={labelStyle}>Button Text</span>
              <input
                type="text"
                value={f.buttonText}
                onChange={(e) => set("buttonText", e.target.value)}
                placeholder="e.g., Claim My Discount"
                maxLength={40}
                style={inputStyle}
              />
            </div>
            <div style={fieldStyle}>
              <span style={labelStyle}>Button URL (optional)</span>
              <input
                type="text"
                value={f.buttonUrl}
                onChange={(e) => set("buttonUrl", e.target.value)}
                placeholder="/collections/sale"
                style={inputStyle}
              />
            </div>
          </div>

          <div style={fieldStyle}>
            <span style={labelStyle}>Background Image URL (optional)</span>
            <input
              type="text"
              value={f.backgroundImage}
              onChange={(e) => set("backgroundImage", e.target.value)}
              placeholder="https://your-cdn.com/promo-image.jpg"
              style={inputStyle}
            />
            <p style={hintStyle}>
              Full URL to an image for the left panel. Leave empty for the
              default dark gradient.
            </p>
          </div>
        </div>
      </s-section>

      {/* ── Typography ───────────────────────── */}
      <s-section heading="Typography">
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          {/* Title row */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 140px 100px",
              gap: "14px",
              alignItems: "end",
            }}
          >
            <div style={fieldStyle}>
              <span style={labelStyle}>Title Color</span>
              <div style={colorRowStyle}>
                <input
                  type="color"
                  value={f.titleColor}
                  onChange={(e) => set("titleColor", e.target.value)}
                  style={{
                    width: "40px",
                    height: "36px",
                    border: "1px solid #c4cdd5",
                    borderRadius: "8px",
                    cursor: "pointer",
                    padding: "2px",
                    background: "#fff",
                  }}
                />
                <input
                  type="text"
                  value={f.titleColor}
                  onChange={(e) => set("titleColor", e.target.value)}
                  maxLength={7}
                  style={{ ...inputStyle, fontFamily: "monospace" }}
                />
              </div>
            </div>
            <div style={fieldStyle}>
              <span style={labelStyle}>Title Size (px)</span>
              <input
                type="number"
                min={12}
                max={48}
                value={f.titleFontSize}
                onChange={(e) => set("titleFontSize", e.target.value)}
                style={inputStyle}
              />
            </div>
            <div
              style={{
                padding: "8px 12px",
                background: "#f9fafb",
                border: "1px solid #e1e3e5",
                borderRadius: "8px",
                overflow: "hidden",
              }}
            >
              <span
                style={{
                  fontSize: `${Math.min(20, parseInt(f.titleFontSize || "24") * 0.7)}px`,
                  fontWeight: 800,
                  color: f.titleColor,
                  whiteSpace: "nowrap",
                }}
              >
                Aa
              </span>
            </div>
          </div>

          {/* Message row */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 140px 100px",
              gap: "14px",
              alignItems: "end",
            }}
          >
            <div style={fieldStyle}>
              <span style={labelStyle}>Message Color</span>
              <div style={colorRowStyle}>
                <input
                  type="color"
                  value={f.messageColor}
                  onChange={(e) => set("messageColor", e.target.value)}
                  style={{
                    width: "40px",
                    height: "36px",
                    border: "1px solid #c4cdd5",
                    borderRadius: "8px",
                    cursor: "pointer",
                    padding: "2px",
                    background: "#fff",
                  }}
                />
                <input
                  type="text"
                  value={f.messageColor}
                  onChange={(e) => set("messageColor", e.target.value)}
                  maxLength={7}
                  style={{ ...inputStyle, fontFamily: "monospace" }}
                />
              </div>
            </div>
            <div style={fieldStyle}>
              <span style={labelStyle}>Message Size (px)</span>
              <input
                type="number"
                min={10}
                max={24}
                value={f.messageFontSize}
                onChange={(e) => set("messageFontSize", e.target.value)}
                style={inputStyle}
              />
            </div>
            <div
              style={{
                padding: "8px 12px",
                background: "#f9fafb",
                border: "1px solid #e1e3e5",
                borderRadius: "8px",
              }}
            >
              <span
                style={{
                  fontSize: `${Math.min(16, parseInt(f.messageFontSize || "14") * 0.85)}px`,
                  color: f.messageColor,
                }}
              >
                Aa
              </span>
            </div>
          </div>
        </div>
      </s-section>

      {/* ── Modal Panel ──────────────────────── */}
      <s-section heading="Modal Panel">
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          {/* Background color */}
          <div style={fieldStyle}>
            <span style={labelStyle}>Content Panel Background</span>
            <p style={hintStyle}>Background color of the right-side content panel.</p>
            <div style={colorRowStyle}>
              <input
                type="color"
                value={f.modalBgColor}
                onChange={(e) => set("modalBgColor", e.target.value)}
                style={{ width: "40px", height: "36px", border: "1px solid #c4cdd5", borderRadius: "8px", cursor: "pointer", padding: "2px", background: "#fff" }}
              />
              <input
                type="text"
                value={f.modalBgColor}
                onChange={(e) => set("modalBgColor", e.target.value)}
                maxLength={7}
                style={{ ...inputStyle, maxWidth: "140px", fontFamily: "monospace" }}
              />
            </div>
          </div>

          {/* Close icon style */}
          <div style={fieldStyle}>
            <span style={labelStyle}>Close Icon Style</span>
            <div style={{ display: "flex", gap: "8px" }}>
              {(["times", "cross", "bold", "thin"] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => set("closeIcon", key)}
                  style={{
                    width: "44px",
                    height: "44px",
                    border: `2px solid ${f.closeIcon === key ? "#005bd3" : "#c4cdd5"}`,
                    borderRadius: "8px",
                    background: f.closeIcon === key ? "#f0f6ff" : "#fff",
                    fontSize: "18px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: f.closeIcon === key ? "#005bd3" : "#52525b",
                    fontFamily: "inherit",
                    transition: "border-color 0.15s, background 0.15s",
                  }}
                >
                  {CLOSE_ICONS[key]}
                </button>
              ))}
            </div>
          </div>

          {/* Close icon colors */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
            <div style={fieldStyle}>
              <span style={labelStyle}>Close Icon Color</span>
              <div style={colorRowStyle}>
                <input
                  type="color"
                  value={f.closeIconColor}
                  onChange={(e) => set("closeIconColor", e.target.value)}
                  style={{ width: "40px", height: "36px", border: "1px solid #c4cdd5", borderRadius: "8px", cursor: "pointer", padding: "2px", background: "#fff" }}
                />
                <input
                  type="text"
                  value={f.closeIconColor}
                  onChange={(e) => set("closeIconColor", e.target.value)}
                  maxLength={7}
                  style={{ ...inputStyle, fontFamily: "monospace" }}
                />
              </div>
            </div>
            <div style={fieldStyle}>
              <span style={labelStyle}>Close Button Background</span>
              <div style={colorRowStyle}>
                <input
                  type="color"
                  value={f.closeIconBg}
                  onChange={(e) => set("closeIconBg", e.target.value)}
                  style={{ width: "40px", height: "36px", border: "1px solid #c4cdd5", borderRadius: "8px", cursor: "pointer", padding: "2px", background: "#fff" }}
                />
                <input
                  type="text"
                  value={f.closeIconBg}
                  onChange={(e) => set("closeIconBg", e.target.value)}
                  maxLength={7}
                  style={{ ...inputStyle, fontFamily: "monospace" }}
                />
              </div>
            </div>
          </div>

          {/* Close button preview */}
          <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 16px", background: "#f9fafb", border: "1px solid #e1e3e5", borderRadius: "8px" }}>
            <span style={{ fontSize: "13px", color: "#6d7175" }}>Preview:</span>
            <div
              style={{
                width: "30px",
                height: "30px",
                borderRadius: "50%",
                background: f.closeIconBg,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "17px",
                color: f.closeIconColor,
                border: "1px solid rgba(0,0,0,0.06)",
              }}
            >
              {CLOSE_ICONS[f.closeIcon] || "×"}
            </div>
          </div>
        </div>
      </s-section>

      {/* ── Custom CSS ───────────────────────── */}
      <s-section heading="Custom CSS">
        {!isPro ? (
          <div style={{ position: "relative" }}>
            <div style={{ filter: "blur(3px)", pointerEvents: "none", userSelect: "none" }}>
              <div style={fieldStyle}>
                <span style={labelStyle}>Custom CSS</span>
                <textarea rows={6} placeholder="#vistora-modal { ... }" style={{ ...inputStyle, resize: "vertical", fontFamily: "monospace", fontSize: "12px" }} readOnly />
                <p style={hintStyle}>Inject custom CSS directly into the modal.</p>
              </div>
            </div>
            <div
              style={{
                position: "absolute", inset: 0,
                background: "rgba(249,250,251,0.88)",
                backdropFilter: "blur(2px)",
                borderRadius: "12px",
                display: "flex", flexDirection: "column",
                alignItems: "center", justifyContent: "center",
                gap: "10px", padding: "24px", textAlign: "center",
              }}
            >
              <div style={{ width: "48px", height: "48px", borderRadius: "50%", background: "linear-gradient(135deg,#7c3aed,#4f46e5)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px", boxShadow: "0 4px 16px rgba(124,58,237,0.3)" }}>
                🔒
              </div>
              <div>
                <p style={{ margin: 0, fontSize: "14px", fontWeight: 800, color: "#0a0a0a" }}>Pro Feature</p>
                <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#6d7175", lineHeight: 1.5 }}>
                  Custom CSS is available on the Pro plan.
                </p>
              </div>
              <Link
                to="/app/billing"
                style={{ padding: "9px 20px", background: "linear-gradient(135deg,#7c3aed,#4f46e5)", color: "#fff", borderRadius: "8px", fontSize: "13px", fontWeight: 700, textDecoration: "none", boxShadow: "0 2px 8px rgba(124,58,237,0.3)" }}
              >
                Upgrade to Pro →
              </Link>
            </div>
          </div>
        ) : (
          <div style={fieldStyle}>
            <span style={labelStyle}>Custom CSS</span>
            <p style={hintStyle}>
              Injected into the page when the modal loads. Target <code>#vistora-modal</code>, <code>#vistora-panel-content</code>, etc.
            </p>
            <textarea
              rows={8}
              value={f.customCss}
              onChange={(e) => set("customCss", e.target.value)}
              placeholder={"/* Example */\n#vistora-modal {\n  border-radius: 24px;\n}"}
              style={{ ...inputStyle, resize: "vertical", fontFamily: "monospace", fontSize: "12px", lineHeight: 1.6 }}
            />
          </div>
        )}
      </s-section>

      {/* ── Button & Accent ──────────────────── */}
      <s-section heading="Button & Accent">
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          {/* Button colors */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "14px",
            }}
          >
            <div style={fieldStyle}>
              <span style={labelStyle}>Button Background</span>
              <div style={colorRowStyle}>
                <input
                  type="color"
                  value={f.buttonBgColor}
                  onChange={(e) => set("buttonBgColor", e.target.value)}
                  style={{
                    width: "40px",
                    height: "36px",
                    border: "1px solid #c4cdd5",
                    borderRadius: "8px",
                    cursor: "pointer",
                    padding: "2px",
                    background: "#fff",
                  }}
                />
                <input
                  type="text"
                  value={f.buttonBgColor}
                  onChange={(e) => set("buttonBgColor", e.target.value)}
                  maxLength={7}
                  style={{ ...inputStyle, fontFamily: "monospace" }}
                />
              </div>
            </div>
            <div style={fieldStyle}>
              <span style={labelStyle}>Button Text Color</span>
              <div style={colorRowStyle}>
                <input
                  type="color"
                  value={f.buttonTextColor}
                  onChange={(e) => set("buttonTextColor", e.target.value)}
                  style={{
                    width: "40px",
                    height: "36px",
                    border: "1px solid #c4cdd5",
                    borderRadius: "8px",
                    cursor: "pointer",
                    padding: "2px",
                    background: "#fff",
                  }}
                />
                <input
                  type="text"
                  value={f.buttonTextColor}
                  onChange={(e) => set("buttonTextColor", e.target.value)}
                  maxLength={7}
                  style={{ ...inputStyle, fontFamily: "monospace" }}
                />
              </div>
            </div>
          </div>

          {/* Button radius + preview */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "200px 1fr",
              gap: "14px",
              alignItems: "end",
            }}
          >
            <div style={fieldStyle}>
              <span style={labelStyle}>Border Radius (px)</span>
              <input
                type="number"
                min={0}
                max={50}
                value={f.buttonRadius}
                onChange={(e) => set("buttonRadius", e.target.value)}
                style={inputStyle}
              />
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "10px 16px",
                background: "#f9fafb",
                border: "1px solid #e1e3e5",
                borderRadius: "8px",
              }}
            >
              <div
                style={{
                  padding: "9px 20px",
                  background: f.buttonBgColor,
                  color: f.buttonTextColor,
                  borderRadius: `${f.buttonRadius}px`,
                  fontSize: "13px",
                  fontWeight: 700,
                  fontFamily: '-apple-system, sans-serif',
                  whiteSpace: "nowrap",
                }}
              >
                {f.buttonText || "Button Preview"}
              </div>
            </div>
          </div>

          {/* Accent color */}
          <div style={fieldStyle}>
            <span style={labelStyle}>Accent Color</span>
            <p style={hintStyle}>
              Used for the decorative bar above the title.
            </p>
            <div style={colorRowStyle}>
              <input
                type="color"
                value={f.accentColor}
                onChange={(e) => set("accentColor", e.target.value)}
                style={{
                  width: "40px",
                  height: "36px",
                  border: "1px solid #c4cdd5",
                  borderRadius: "8px",
                  cursor: "pointer",
                  padding: "2px",
                  background: "#fff",
                }}
              />
              <input
                type="text"
                value={f.accentColor}
                onChange={(e) => set("accentColor", e.target.value)}
                maxLength={7}
                style={{ ...inputStyle, maxWidth: "140px", fontFamily: "monospace" }}
              />
              <div
                style={{
                  width: "48px",
                  height: "4px",
                  borderRadius: "2px",
                  background: `linear-gradient(90deg, ${f.accentColor}, ${f.accentColor}88)`,
                  flexShrink: 0,
                }}
              />
            </div>
          </div>
        </div>
      </s-section>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
