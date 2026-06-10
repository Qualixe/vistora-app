/**
 * Vistora – Smart Visitor Modal System
 * Lightweight, dependency-free storefront script.
 * Loaded via the Vistora App Embed block.
 */
(function () {
  'use strict';

  // Guard against double-init (e.g. theme previewer reloads)
  if (window.__vistoraInit) return;
  window.__vistoraInit = true;

  var root = document.getElementById('vistora-root');
  if (!root) {
    console.warn('vistora: #vistora-root not found — is the App Embed enabled in Theme Customizer?');
    return;
  }

  var shop = root.getAttribute('data-shop');
  if (!shop) {
    console.warn('vistora: data-shop missing on #vistora-root');
    return;
  }

  // Config is fetched via Shopify App Proxy — no backend URL needed.
  // Shopify routes /apps/vistora → your backend automatically.
  var CONFIG_URL = '/apps/vistora?shop=' + encodeURIComponent(shop);

  console.log('vistora: booted — shop:', shop);

  // ─── Fetch helpers ───────────────────────────────────────────────────────

  function fetchJSON(url, cb) {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);
    xhr.timeout = 6000;
    xhr.onload = function () {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          cb(null, JSON.parse(xhr.responseText));
        } catch (e) {
          cb(e, null);
        }
      } else {
        cb(new Error('HTTP ' + xhr.status), null);
      }
    };
    xhr.onerror = xhr.ontimeout = function () {
      cb(new Error('Network error'), null);
    };
    xhr.send();
  }

  // ─── Frequency helpers ───────────────────────────────────────────────────

  function storageKey(cfg) {
    return 'vistora_v1_' + String(cfg.id || shop).replace(/\W/g, '_');
  }

  function alreadyShown(cfg) {
    if (cfg.frequencyRules === 'always') return false;
    var key = storageKey(cfg);
    try {
      if (cfg.frequencyRules === 'session') {
        return !!sessionStorage.getItem(key);
      }
      if (cfg.frequencyRules === 'daily') {
        var ts = localStorage.getItem(key);
        return !!ts && Date.now() - Number(ts) < 86400000;
      }
    } catch (_) {
      // storage blocked (private browsing, etc.) — show anyway
    }
    return false;
  }

  function recordShown(cfg) {
    if (cfg.frequencyRules === 'always') return;
    var key = storageKey(cfg);
    try {
      if (cfg.frequencyRules === 'session') {
        sessionStorage.setItem(key, '1');
      } else if (cfg.frequencyRules === 'daily') {
        localStorage.setItem(key, String(Date.now()));
      }
    } catch (_) {}
  }

  // ─── Rule checks ─────────────────────────────────────────────────────────

  function passesPageRule(cfg) {
    var path = window.location.pathname;
    if (cfg.pageRules === 'product')
      return path.indexOf('/products/') === 0;
    if (cfg.pageRules === 'collection')
      return path.indexOf('/collections/') === 0;
    return true; // 'all'
  }

  function passesDeviceRule(cfg) {
    var isMobile = window.innerWidth <= 768;
    if (cfg.deviceRules === 'mobile') return isMobile;
    if (cfg.deviceRules === 'desktop') return !isMobile;
    return true; // 'all'
  }

  // ─── Styles ──────────────────────────────────────────────────────────────

  function injectStyles(cfg) {
    // Always recreate so dynamic values apply
    var old = document.getElementById('vistora-css');
    if (old) old.parentNode.removeChild(old);

    var accent      = cfg.accentColor     || '#7c3aed';
    var titleClr    = cfg.titleColor      || '#0a0a0a';
    var titleSz     = (cfg.titleFontSize  || 24) + 'px';
    var msgClr      = cfg.messageColor    || '#52525b';
    var msgSz       = (cfg.messageFontSize || 14) + 'px';
    var btnBg       = cfg.buttonBgColor   || '#111111';
    var btnClr      = cfg.buttonTextColor || '#ffffff';
    var btnR        = (cfg.buttonRadius   || 10) + 'px';
    var modalBg     = cfg.modalBgColor    || '#ffffff';
    var closeClr    = cfg.closeIconColor  || '#71717a';
    var closeBg     = cfg.closeIconBg     || '#f4f4f5';

    var s = document.createElement('style');
    s.id = 'vistora-css';
    s.textContent = [
      /* overlay — blurred backdrop */
      '#vistora-overlay{position:fixed;inset:0;background:rgba(0,0,0,.65);',
      '  backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);',
      '  z-index:2147483647;display:flex;align-items:center;justify-content:center;',
      '  padding:16px;box-sizing:border-box;opacity:0;transition:opacity .35s ease;}',
      '#vistora-overlay.v-open{opacity:1}',

      /* modal wrapper — split panel */
      '#vistora-modal{display:flex;max-width:700px;width:100%;min-height:400px;',
      '  border-radius:20px;overflow:hidden;',
      '  box-shadow:0 40px 100px rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.06);',
      '  transform:translateY(36px) scale(.94);',
      '  transition:transform .45s cubic-bezier(.34,1.56,.64,1);',
      '  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;}',
      '#vistora-overlay.v-open #vistora-modal{transform:none}',

      /* left image panel */
      '#vistora-panel-img{flex:0 0 42%;position:relative;',
      '  background:linear-gradient(145deg,#0f0c29 0%,#302b63 55%,#24243e 100%);',
      '  background-size:cover;background-position:center;',
      '  display:flex;flex-direction:column;',
      '  align-items:flex-start;justify-content:flex-end;padding:28px;overflow:hidden;}',
      '#vistora-panel-img::before{content:"";position:absolute;top:-70px;right:-70px;',
      '  width:220px;height:220px;border-radius:50%;',
      '  background:rgba(255,255,255,.055);pointer-events:none;}',
      '#vistora-panel-img::after{content:"";position:absolute;bottom:-50px;left:-50px;',
      '  width:180px;height:180px;border-radius:50%;',
      '  background:rgba(255,255,255,.04);pointer-events:none;}',

      /* scrim + badge */
      '#vistora-img-scrim{position:absolute;inset:0;pointer-events:none;',
      '  background:linear-gradient(to top,rgba(0,0,0,.72) 0%,rgba(0,0,0,.18) 55%,transparent 100%);}',
      '#vistora-img-badge{position:relative;z-index:1;',
      '  display:inline-flex;align-items:center;gap:5px;padding:5px 12px;',
      '  background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);',
      '  border-radius:100px;font-size:10px;font-weight:700;',
      '  letter-spacing:.1em;text-transform:uppercase;color:rgba(255,255,255,.92);',
      '  backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);}',

      /* right content panel */
      '#vistora-panel-content{flex:1;background:' + modalBg + ';display:flex;flex-direction:column;',
      '  justify-content:center;padding:44px 40px 36px;position:relative;box-sizing:border-box;}',

      /* close button */
      '#vistora-close{position:absolute;top:16px;right:16px;width:30px;height:30px;',
      '  background:' + closeBg + ';border:none;border-radius:50%;font-size:17px;line-height:1;',
      '  cursor:pointer;display:flex;align-items:center;justify-content:center;',
      '  color:' + closeClr + ';transition:background .2s,color .2s;padding:0;}',
      '#vistora-close:hover{background:#e4e4e7;color:#18181b}',
      '#vistora-close:focus-visible{outline:2px solid #005bd3;outline-offset:2px}',

      /* accent line — dynamic color */
      '#vistora-accent{width:36px;height:3px;border-radius:2px;margin:0 0 16px;',
      '  background:linear-gradient(90deg,' + accent + ',' + accent + '99);}',

      /* title — dynamic color + size */
      '#vistora-title{margin:0 0 10px;font-size:' + titleSz + ';font-weight:800;',
      '  color:' + titleClr + ';line-height:1.2;letter-spacing:-.025em;}',

      /* message — dynamic color + size */
      '#vistora-msg{margin:0 0 26px;font-size:' + msgSz + ';',
      '  color:' + msgClr + ';line-height:1.75;}',

      /* CTA — dynamic bg, text color, radius */
      '#vistora-cta{display:block;width:100%;padding:14px 24px;',
      '  background:' + btnBg + ';color:' + btnClr + ';',
      '  border:none;border-radius:' + btnR + ';',
      '  font-size:14px;font-weight:700;cursor:pointer;text-decoration:none;',
      '  text-align:center;letter-spacing:.015em;font-family:inherit;',
      '  transition:opacity .2s,transform .15s;box-sizing:border-box;}',
      '#vistora-cta:hover{opacity:.84}',
      '#vistora-cta:active{transform:scale(.98)}',
      '#vistora-cta:focus-visible{outline:2px solid #005bd3;outline-offset:2px}',

      /* no-thanks link */
      '#vistora-nothanks{display:block;width:100%;margin-top:10px;padding:0;',
      '  background:none;border:none;font-size:12px;color:#a1a1aa;',
      '  cursor:pointer;text-align:center;font-family:inherit;transition:color .2s;}',
      '#vistora-nothanks:hover{color:#52525b}',

      /* mobile — stacked layout */
      '@media(max-width:580px){',
      '  #vistora-modal{flex-direction:column;min-height:unset;max-width:100%;border-radius:16px}',
      '  #vistora-panel-img{flex:0 0 130px;min-height:130px;padding:20px}',
      '  #vistora-panel-content{padding:28px 24px 24px}',
      '  #vistora-title{font-size:' + Math.max(16, (cfg.titleFontSize || 24) - 4) + 'px}',
      '  #vistora-msg{font-size:' + Math.max(11, (cfg.messageFontSize || 14) - 1) + 'px;margin-bottom:20px}',
      '}',
    ].join('');
    document.head.appendChild(s);
  }

  // ─── Modal DOM ───────────────────────────────────────────────────────────

  function buildModal(cfg) {
    var overlay = document.createElement('div');
    overlay.id = 'vistora-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'vistora-title');

    var modal = document.createElement('div');
    modal.id = 'vistora-modal';

    /* ── Left image panel ── */
    var imgPanel = document.createElement('div');
    imgPanel.id = 'vistora-panel-img';
    if (cfg.backgroundImage) {
      imgPanel.style.backgroundImage = 'url(' + cfg.backgroundImage + ')';
    }

    var scrim = document.createElement('div');
    scrim.id = 'vistora-img-scrim';

    var badge = document.createElement('div');
    badge.id = 'vistora-img-badge';
    badge.innerHTML = '&#10022; EXCLUSIVE OFFER';

    imgPanel.appendChild(scrim);
    imgPanel.appendChild(badge);

    /* ── Right content panel ── */
    var contentPanel = document.createElement('div');
    contentPanel.id = 'vistora-panel-content';

    var closeBtn = document.createElement('button');
    closeBtn.id = 'vistora-close';
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Close');
    var closeIcons = { times: '×', cross: '✕', bold: '✖', thin: '✗' };
    closeBtn.textContent = closeIcons[cfg.closeIcon] || closeIcons.times;

    var accent = document.createElement('div');
    accent.id = 'vistora-accent';

    var h = document.createElement('h2');
    h.id = 'vistora-title';
    h.textContent = cfg.modalTitle || '';

    var p = document.createElement('p');
    p.id = 'vistora-msg';
    p.textContent = cfg.modalMessage || '';

    var cta;
    if (cfg.buttonUrl) {
      cta = document.createElement('a');
      cta.href = cfg.buttonUrl;
      cta.rel = 'noopener';
    } else {
      cta = document.createElement('button');
      cta.type = 'button';
    }
    cta.id = 'vistora-cta';
    cta.textContent = cfg.buttonText || 'Continue';

    var noThanks = document.createElement('button');
    noThanks.id = 'vistora-nothanks';
    noThanks.type = 'button';
    noThanks.textContent = 'No thanks';

    contentPanel.appendChild(closeBtn);
    contentPanel.appendChild(accent);
    contentPanel.appendChild(h);
    contentPanel.appendChild(p);
    contentPanel.appendChild(cta);
    contentPanel.appendChild(noThanks);

    modal.appendChild(imgPanel);
    modal.appendChild(contentPanel);
    overlay.appendChild(modal);

    /* dismiss logic */
    function dismiss() {
      overlay.classList.remove('v-open');
      document.removeEventListener('keydown', onKey);
      setTimeout(function () {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      }, 400);
    }

    function onKey(e) {
      if (e.key === 'Escape' || e.keyCode === 27) dismiss();
    }

    closeBtn.addEventListener('click', dismiss);
    noThanks.addEventListener('click', dismiss);
    cta.addEventListener('click', function () {
      if (!cfg.buttonUrl) dismiss();
    });
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) dismiss();
    });
    document.addEventListener('keydown', onKey);

    return { overlay: overlay, closeBtn: closeBtn };
  }

  // ─── Custom CSS ──────────────────────────────────────────────────────────

  function injectCustomCss(cfg) {
    if (!cfg.customCss) return;
    var old = document.getElementById('vistora-custom-css');
    if (old) old.parentNode.removeChild(old);
    var s = document.createElement('style');
    s.id = 'vistora-custom-css';
    s.textContent = cfg.customCss;
    document.head.appendChild(s);
  }

  // ─── Show modal ──────────────────────────────────────────────────────────

  function showModal(cfg) {
    // Avoid showing if another instance beat us (race condition)
    if (document.getElementById('vistora-overlay')) return;

    console.log('vistora: showing modal');
    injectStyles(cfg);
    injectCustomCss(cfg);
    var modal = buildModal(cfg);
    document.body.appendChild(modal.overlay);

    // Double rAF ensures CSS transition fires after paint
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        modal.overlay.classList.add('v-open');
        modal.closeBtn.focus();
      });
    });

    recordShown(cfg);
  }

  // ─── Orchestration ───────────────────────────────────────────────────────

  function attemptShow(cfg) {
    if (!cfg || !cfg.enabled) {
      console.log('vistora: modal is disabled — enable it in the Vistora admin dashboard.');
      return;
    }
    if (!passesPageRule(cfg)) {
      console.log('vistora: page rule blocked (' + cfg.pageRules + ' vs ' + window.location.pathname + ')');
      return;
    }
    if (!passesDeviceRule(cfg)) {
      console.log('vistora: device rule blocked (' + cfg.deviceRules + ', screen=' + window.innerWidth + 'px)');
      return;
    }
    if (alreadyShown(cfg)) {
      console.log('vistora: already shown this ' + cfg.frequencyRules + ' — use DevTools to clear storage and reload.');
      return;
    }

    var delayMs = Math.max(0, (cfg.triggerDelay || 0)) * 1000;

    function doShow() {
      if (cfg.cartMinTotal > 0) {
        fetchJSON('/cart.js', function (err, cart) {
          if (err) return;
          var total = (cart && cart.total_price ? cart.total_price : 0) / 100;
          if (total < cfg.cartMinTotal) return;
          showModal(cfg);
        });
      } else {
        showModal(cfg);
      }
    }

    // Exit-intent trigger (pro): fires when mouse leaves viewport toward top
    if (cfg.exitIntent) {
      var exitFired = false;
      document.addEventListener('mouseleave', function onExit(e) {
        if (exitFired || e.clientY > 20) return;
        exitFired = true;
        document.removeEventListener('mouseleave', onExit);
        console.log('vistora: exit intent triggered');
        doShow();
      });
      console.log('vistora: exit intent listener attached');
      // Also show after delay if exit never fires
      if (delayMs > 0) setTimeout(function () { if (!exitFired) { exitFired = true; doShow(); } }, delayMs);
      return;
    }

    // Scroll-depth trigger (pro): fires when scroll % reached
    if (cfg.scrollTrigger > 0) {
      var scrollFired = false;
      function onScroll() {
        if (scrollFired) return;
        var el = document.documentElement;
        var pct = (el.scrollTop / (el.scrollHeight - el.clientHeight || 1)) * 100;
        if (pct >= cfg.scrollTrigger) {
          scrollFired = true;
          window.removeEventListener('scroll', onScroll);
          console.log('vistora: scroll trigger fired at ' + Math.round(pct) + '%');
          setTimeout(doShow, delayMs);
        }
      }
      window.addEventListener('scroll', onScroll, { passive: true });
      console.log('vistora: scroll trigger listener attached (' + cfg.scrollTrigger + '%)');
      return;
    }

    // Default: time-based delay
    setTimeout(doShow, delayMs);
  }

  // ─── Boot ────────────────────────────────────────────────────────────────

  function boot() {
    fetchJSON(CONFIG_URL, function (err, cfg) {
      if (err) { console.warn('vistora: config fetch failed —', err.message); return; }
      if (!cfg) return;
      console.log('vistora: config loaded', cfg);
      attemptShow(cfg);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
