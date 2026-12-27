/* ==========================================================================
   Uni+ HKDSE Chemistry Interactive Guide Engine
   Compatible drop-in runtime for window.GUIDE_ENGINE:
   { renderPeriodicTable, create3DStage, createGuidedTour, mountToolboxModal }
   ========================================================================== */
(function () {
  'use strict';

  if (typeof document !== 'undefined' && !document.querySelector('link[rel*="icon"]')) {
    const icon = document.createElement('link');
    icon.rel = 'icon';
    icon.href = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="%232563eb"/><text x="16" y="21" font-size="18" text-anchor="middle" fill="white">⚛</text></svg>';
    document.head.appendChild(icon);
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function parseColor(color) {
    if (!color || typeof color !== 'string') return { r: 100, g: 116, b: 139, a: 1 };
    const s = color.trim();
    if (s.startsWith('#')) {
      let hex = s.slice(1);
      if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
      const n = parseInt(hex.slice(0, 6), 16);
      if (!Number.isNaN(n)) {
        return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: 1 };
      }
    }
    const m = s.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
    if (m) {
      return {
        r: Math.round(Number(m[1])),
        g: Math.round(Number(m[2])),
        b: Math.round(Number(m[3])),
        a: m[4] === undefined ? 1 : Number(m[4])
      };
    }
    return { r: 100, g: 116, b: 139, a: 1 };
  }

  function shadeColor(color, factor, alphaOverride) {
    const c = parseColor(color);
    const adj = (ch) => {
      if (factor >= 0) return Math.round(clamp(ch + (255 - ch) * factor, 0, 255));
      return Math.round(clamp(ch * (1 + factor), 0, 255));
    };
    const a = alphaOverride === undefined ? c.a : alphaOverride;
    return `rgba(${adj(c.r)}, ${adj(c.g)}, ${adj(c.b)}, ${a})`;
  }

  function luminance(color) {
    const c = parseColor(color);
    return (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  // ---------- 1. Interactive 3D Canvas Stage ----------
  function create3DStage(canvas, drawFn) {
    const ctx = canvas.getContext('2d');
    const defaults = { rotX: 0.28, rotY: 0.42, zoom: 1.0 };
    const state = {
      rotX: defaults.rotX,
      rotY: defaults.rotY,
      zoom: defaults.zoom,
      autoRotate: true,
      t: 0
    };

    let target = null;
    let width = 760;
    let height = 430;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let rafId = 0;
    let destroyed = false;
    let lastTs = 0;
    let cachedSinX = 0;
    let cachedCosX = 1;
    let cachedSinY = 0;
    let cachedCosY = 1;

    function resize() {
      const parent = canvas.parentElement;
      const rect = parent ? parent.getBoundingClientRect() : canvas.getBoundingClientRect();
      width = Math.max(260, Math.round(rect.width || 760));
      height = Math.max(260, Math.round(rect.height || 430));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    }

    function updateTrig() {
      cachedSinX = Math.sin(state.rotX);
      cachedCosX = Math.cos(state.rotX);
      cachedSinY = Math.sin(state.rotY);
      cachedCosY = Math.cos(state.rotY);
    }

    // Convention: larger z = further away from viewer (app.js sorts items by b.z - a.z)
    function project(pt, w, h) {
      const x = pt.x;
      const y = pt.y;
      const z = pt.z;
      const x1 = x * cachedCosY + z * cachedSinY;
      const z1 = -x * cachedSinY + z * cachedCosY;
      const y2 = y * cachedCosX - z1 * cachedSinX;
      const z2 = y * cachedSinX + z1 * cachedCosX;
      const fov = 620;
      const denom = Math.max(120, fov + z2);
      const fitScale = clamp(Math.min(w / 620, h / 420), 0.62, 1.25);
      const scale = (fov / denom) * state.zoom * fitScale;
      return {
        x: w * 0.5 + x1 * scale,
        y: h * 0.5 + y2 * scale,
        z: z2,
        scale
      };
    }

    function drawBackground(w, h) {
      const grad = ctx.createRadialGradient(
        w * 0.5, h * 0.44, Math.min(w, h) * 0.05,
        w * 0.5, h * 0.5, Math.max(w, h) * 0.72
      );
      grad.addColorStop(0, '#f8fbff');
      grad.addColorStop(0.58, '#edf3fa');
      grad.addColorStop(1, '#dce6f2');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle laboratory dot grid
      ctx.save();
      ctx.fillStyle = 'rgba(100, 116, 139, 0.11)';
      const step = 32;
      for (let gx = step; gx < w; gx += step) {
        for (let gy = step; gy < h; gy += step) {
          ctx.fillRect(gx - 0.75, gy - 0.75, 1.5, 1.5);
        }
      }
      ctx.restore();
    }

    function drawStageBase3D(w, h, yOffset, radius) {
      const yOff = yOffset === undefined ? 132 : yOffset;
      const rad = radius === undefined ? 175 : radius;
      const segs = 48;
      const pts = [];
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        pts.push(project({ x: Math.cos(a) * rad, y: yOff, z: Math.sin(a) * rad }, w, h));
      }
      const center = project({ x: 0, y: yOff, z: 0 }, w, h);

      ctx.save();
      // Soft floor shadow ellipse
      ctx.beginPath();
      pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();
      const fillGrad = ctx.createRadialGradient(
        center.x, center.y, 4,
        center.x, center.y, Math.max(20, rad * center.scale * 1.05)
      );
      fillGrad.addColorStop(0, 'rgba(148, 163, 184, 0.24)');
      fillGrad.addColorStop(0.65, 'rgba(148, 163, 184, 0.10)');
      fillGrad.addColorStop(1, 'rgba(148, 163, 184, 0.0)');
      ctx.fillStyle = fillGrad;
      ctx.fill();

      // Subtle concentric rings
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.20)';
      ctx.lineWidth = 1;
      ctx.stroke();

      const innerPts = [];
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        innerPts.push(project({ x: Math.cos(a) * rad * 0.65, y: yOff, z: Math.sin(a) * rad * 0.65 }, w, h));
      }
      ctx.beginPath();
      innerPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
      ctx.stroke();

      // Crosshairs
      const ax1 = project({ x: -rad * 0.92, y: yOff, z: 0 }, w, h);
      const ax2 = project({ x: rad * 0.92, y: yOff, z: 0 }, w, h);
      const az1 = project({ x: 0, y: yOff, z: -rad * 0.92 }, w, h);
      const az2 = project({ x: 0, y: yOff, z: rad * 0.92 }, w, h);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(ax1.x, ax1.y); ctx.lineTo(ax2.x, ax2.y);
      ctx.moveTo(az1.x, az1.y); ctx.lineTo(az2.x, az2.y);
      ctx.stroke();
      ctx.restore();
    }

    function drawGlowOrb(x, y, r, color, alpha) {
      if (r <= 0.5) return;
      const a = alpha === undefined ? 0.4 : alpha;
      ctx.save();
      const grad = ctx.createRadialGradient(x, y, r * 0.05, x, y, r);
      grad.addColorStop(0, shadeColor(color, 0.45, a));
      grad.addColorStop(0.45, shadeColor(color, 0.0, a * 0.45));
      grad.addColorStop(1, shadeColor(color, -0.1, 0));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawSphere(x, y, r, color, label, subLabel, alpha, opt) {
      const rad = Math.max(0.8, r);
      const a = alpha === undefined ? 1 : alpha;
      const o = opt || {};

      ctx.save();
      ctx.globalAlpha = clamp(a, 0, 1);

      // Optional outer glow halo
      if (o.glow && o.glow > 0) {
        const gr = rad * (1.85 + o.glow * 0.55);
        const glowGrad = ctx.createRadialGradient(x, y, rad * 0.35, x, y, gr);
        glowGrad.addColorStop(0, shadeColor(color, 0.25, Math.min(0.42, 0.22 * o.glow)));
        glowGrad.addColorStop(1, shadeColor(color, 0, 0));
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(x, y, gr, 0, Math.PI * 2);
        ctx.fill();
      }

      if (o.glass) {
        const gGrad = ctx.createRadialGradient(
          x - rad * 0.34, y - rad * 0.34, rad * 0.06,
          x, y, rad
        );
        gGrad.addColorStop(0, shadeColor(color, 0.85, clamp(a * 1.4, 0, 0.55)));
        gGrad.addColorStop(0.65, shadeColor(color, 0.05, a));
        gGrad.addColorStop(1, shadeColor(color, -0.35, clamp(a * 1.3, 0, 0.48)));
        ctx.fillStyle = gGrad;
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = o.rimColor || shadeColor(color, -0.15, clamp(a * 1.8, 0.28, 0.72));
        ctx.lineWidth = Math.max(1, rad * 0.055);
        ctx.stroke();

        // Crisp specular reflection crescent
        ctx.beginPath();
        ctx.ellipse(x - rad * 0.34, y - rad * 0.34, rad * 0.24, rad * 0.13, -0.65, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.46)';
        ctx.fill();
      } else {
        const sGrad = ctx.createRadialGradient(
          x - rad * 0.32, y - rad * 0.34, rad * 0.06,
          x + rad * 0.08, y + rad * 0.08, rad * 1.1
        );
        if (o.metallic) {
          sGrad.addColorStop(0, '#ffffff');
          sGrad.addColorStop(0.24, shadeColor(color, 0.52, 1));
          sGrad.addColorStop(0.62, shadeColor(color, -0.05, 1));
          sGrad.addColorStop(1, shadeColor(color, -0.5, 1));
        } else {
          sGrad.addColorStop(0, shadeColor(color, 0.65, 1));
          sGrad.addColorStop(0.45, shadeColor(color, 0.0, 1));
          sGrad.addColorStop(1, shadeColor(color, -0.44, 1));
        }
        ctx.fillStyle = sGrad;
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fill();

        if (o.rimColor) {
          ctx.strokeStyle = o.rimColor;
          ctx.lineWidth = clamp(rad * 0.09, 0.8, 2.0);
          ctx.stroke();
        } else if (rad > 6) {
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.16)';
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      // Restore full alpha for crisp text labels even on glass spheres
      if (label || subLabel) {
        ctx.globalAlpha = 1;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const lum = luminance(color);
        const darkFill = !o.glass && lum > 0.72;
        const textCol = o.glass ? '#0f172a' : (darkFill ? '#0f172a' : '#ffffff');
        const shadowCol = textCol === '#ffffff' ? 'rgba(15, 23, 42, 0.55)' : 'rgba(255, 255, 255, 0.88)';
        const mainSize = clamp(Math.round(rad * (subLabel ? 0.52 : (String(label).length > 2 ? 0.56 : 0.72))), 9, 18);
        const subSize = clamp(Math.round(rad * 0.34), 8, 12);

        ctx.shadowColor = shadowCol;
        ctx.shadowBlur = o.glass ? 5 : 3;
        ctx.lineJoin = 'round';
        const drawTxt = (txt, tx, ty, font) => {
          ctx.font = font;
          if (o.glass) {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
            ctx.lineWidth = 3.6;
            ctx.strokeText(txt, tx, ty);
          }
          ctx.fillStyle = textCol;
          ctx.fillText(txt, tx, ty);
        };
        if (label && subLabel) {
          drawTxt(label, x, y - rad * 0.16, `800 ${mainSize}px "Inter", "Noto Sans HK", sans-serif`);
          drawTxt(subLabel, x, y + rad * 0.34, `700 ${subSize}px "Inter", "Noto Sans HK", sans-serif`);
        } else if (label) {
          drawTxt(label, x, y + 0.5, `800 ${mainSize}px "Inter", "Noto Sans HK", sans-serif`);
        } else if (subLabel) {
          drawTxt(subLabel, x, y + 0.5, `800 ${subSize}px "Inter", "Noto Sans HK", sans-serif`);
        }
      }

      ctx.restore();
    }

    function drawCometTrail(pts, color, width) {
      if (!pts || pts.length < 2) return;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const n = pts.length;
      for (let i = 1; i < n; i++) {
        const frac = i / (n - 1);
        ctx.strokeStyle = shadeColor(color, 0.1, frac * frac * 0.78);
        ctx.lineWidth = Math.max(0.8, width * frac);
        ctx.beginPath();
        ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
        ctx.lineTo(pts[i].x, pts[i].y);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawCross3D(x, y, r, color) {
      const arm = Math.max(3, r * 0.92);
      ctx.save();
      ctx.lineCap = 'round';
      // Subtle dark backing stroke for visibility on light background
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.lineWidth = Math.max(3.6, arm * 0.55);
      ctx.beginPath();
      ctx.moveTo(x - arm, y - arm); ctx.lineTo(x + arm, y + arm);
      ctx.moveTo(x + arm, y - arm); ctx.lineTo(x - arm, y + arm);
      ctx.stroke();

      ctx.strokeStyle = color || '#10b981';
      ctx.lineWidth = Math.max(2.1, arm * 0.34);
      ctx.beginPath();
      ctx.moveTo(x - arm, y - arm); ctx.lineTo(x + arm, y + arm);
      ctx.moveTo(x + arm, y - arm); ctx.lineTo(x - arm, y + arm);
      ctx.stroke();
      ctx.restore();
    }

    function drawBond(p1, p2, opt) {
      const o = opt || {};
      const order = o.order || 1;
      const lw = o.width || 3.4;
      const col = o.color || '#64748b';
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const len = Math.hypot(dx, dy);
      if (len < 1) return;

      const nx = -dy / len;
      const ny = dx / len;
      const offsets = order === 1 ? [0] : order === 2 ? [-lw * 1.15, lw * 1.15] : [-lw * 1.85, 0, lw * 1.85];

      ctx.save();
      ctx.lineCap = 'round';
      if (o.dashed) ctx.setLineDash([6, 5]);
      if (o.glow) {
        ctx.shadowColor = col;
        ctx.shadowBlur = 10;
      }

      const isVeryLight = luminance(col) > 0.72 && parseColor(col).a > 0.35;
      offsets.forEach((off) => {
        const ax = p1.x + nx * off;
        const ay = p1.y + ny * off;
        const bx = p2.x + nx * off;
        const by = p2.y + ny * off;

        if (isVeryLight) {
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.28)';
          ctx.lineWidth = lw + 1.8;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.stroke();
        }

        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
      });

      if (o.arrow) {
        ctx.setLineDash([]);
        const ux = dx / len;
        const uy = dy / len;
        const headLen = clamp(lw * 2.6, 9, 15);
        const mx = p1.x + dx * 0.62;
        const my = p1.y + dy * 0.62;
        ctx.fillStyle = col;
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(mx + ux * headLen * 0.55, my + uy * headLen * 0.55);
        ctx.lineTo(mx - ux * headLen * 0.55 + nx * headLen * 0.48, my - uy * headLen * 0.55 + ny * headLen * 0.48);
        ctx.lineTo(mx - ux * headLen * 0.55 - nx * headLen * 0.48, my - uy * headLen * 0.55 - ny * headLen * 0.48);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawArrow3D(p1, p2, color, label) {
      if (!p1 || !p2) return;
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const len = Math.hypot(dx, dy);
      if (len < 2) return;

      const col = color || '#f59e0b';
      const ux = dx / len;
      const uy = dy / len;
      const nx = -uy;
      const ny = ux;
      const headLen = clamp(len * 0.34, 10, 15);
      const headHalfW = headLen * 0.46;
      const shaftEndX = p2.x - ux * (headLen * 0.72);
      const shaftEndY = p2.y - uy * (headLen * 0.72);

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Dark backing stroke for crisp contrast against light studio background
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.38)';
      ctx.lineWidth = 6.2;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(shaftEndX, shaftEndY);
      ctx.stroke();

      // Main bright arrow shaft
      ctx.strokeStyle = col;
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(shaftEndX, shaftEndY);
      ctx.stroke();

      // Filled triangular arrowhead at p2
      ctx.fillStyle = col;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.42)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(p2.x, p2.y);
      ctx.lineTo(p2.x - ux * headLen + nx * headHalfW, p2.y - uy * headLen + ny * headHalfW);
      ctx.lineTo(p2.x - ux * headLen - nx * headHalfW, p2.y - uy * headLen - ny * headHalfW);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Optional pill label offset away from arrowhead
      if (label) {
        const text = String(label);
        const font = '800 11px "Inter", "Noto Sans HK", sans-serif';
        ctx.font = font;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const tw = ctx.measureText(text).width;
        const boxW = tw + 14;
        const boxH = 20;
        const lx = p1.x + (nx >= 0 ? -1 : 1) * (Math.abs(ux) > 0.6 ? 0 : (boxW * 0.5 + 8));
        const ly = Math.abs(ux) > 0.6 ? p1.y - 16 : (p1.y + p2.y) * 0.5 - 4;
        const rx = lx - boxW * 0.5;
        const ry = ly - boxH * 0.5;

        ctx.shadowColor = 'rgba(15, 23, 42, 0.16)';
        ctx.shadowBlur = 6;
        roundRectPath(ctx, rx, ry, boxW, boxH, 999);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.fillText(text, lx, ly + 0.5);
      }

      ctx.restore();
    }

    function pushPoly3D(items, pts3d, w, h, fill, stroke, lw, zBias) {
      if (!pts3d || pts3d.length < 3) return;
      const proj = pts3d.map((p) => project(p, w, h));
      let zSum = 0;
      for (let i = 0; i < proj.length; i++) zSum += proj[i].z;
      const z = zSum / proj.length + (zBias || 0);
      items.push({
        z,
        draw: () => {
          ctx.save();
          ctx.beginPath();
          proj.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
          ctx.closePath();
          if (fill) {
            ctx.fillStyle = fill;
            ctx.fill();
          }
          if (stroke) {
            ctx.strokeStyle = stroke;
            ctx.lineWidth = lw === undefined ? 1.2 : lw;
            ctx.stroke();
          }
          ctx.restore();
        }
      });
    }

    function pushBox3D(items, w, h, cx, cy, cz, sx, sy, sz, color, opt) {
      const o = opt || {};
      const alpha = o.alpha === undefined ? 0.92 : o.alpha;
      const hasStroke = o.stroke !== null;
      const stroke = hasStroke ? (o.stroke || 'rgba(15, 23, 42, 0.24)') : null;
      const hx = sx * 0.5;
      const hy = sy * 0.5;
      const hz = sz * 0.5;
      const verts = [
        { x: cx - hx, y: cy - hy, z: cz - hz }, // 0
        { x: cx + hx, y: cy - hy, z: cz - hz }, // 1
        { x: cx + hx, y: cy + hy, z: cz - hz }, // 2
        { x: cx - hx, y: cy + hy, z: cz - hz }, // 3
        { x: cx - hx, y: cy - hy, z: cz + hz }, // 4
        { x: cx + hx, y: cy - hy, z: cz + hz }, // 5
        { x: cx + hx, y: cy + hy, z: cz + hz }, // 6
        { x: cx - hx, y: cy + hy, z: cz + hz }  // 7
      ];
      const pVerts = verts.map((v) => project(v, w, h));
      const faces = [
        { idx: [0, 1, 2, 3], shade: -0.04 }, // back/front
        { idx: [4, 5, 6, 7], shade: 0.06 },
        { idx: [0, 1, 5, 4], shade: 0.22 },  // top
        { idx: [3, 2, 6, 7], shade: -0.22 }, // bottom
        { idx: [0, 3, 7, 4], shade: -0.10 }, // left
        { idx: [1, 2, 6, 5], shade: 0.08 }   // right
      ];
      faces.forEach((f) => {
        const pts = f.idx.map((i) => pVerts[i]);
        const zAvg = (pts[0].z + pts[1].z + pts[2].z + pts[3].z) * 0.25 + (o.zBias || 0);
        const fill = shadeColor(color, f.shade, alpha);
        items.push({
          z: zAvg,
          draw: () => {
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(pts[0].x, pts[0].y);
            for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
            ctx.closePath();
            ctx.fillStyle = fill;
            ctx.fill();
            if (stroke) {
              ctx.strokeStyle = stroke;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
            ctx.restore();
          }
        });
      });
    }

    function pushCylinder3D(items, w, h, p0, p1, r0, r1, color, opt) {
      const o = opt || {};
      const segs = o.segs || 12;
      const alpha = o.alpha === undefined ? 0.9 : o.alpha;
      const zBias = o.zBias || 0;
      const dx = p1.x - p0.x;
      const dy = p1.y - p0.y;
      const dz = p1.z - p0.z;
      const len = Math.hypot(dx, dy, dz);
      if (len < 0.001) return;

      const axis = { x: dx / len, y: dy / len, z: dz / len };
      const ref = Math.abs(axis.y) < 0.9 ? { x: 0, y: 1, z: 0 } : { x: 1, y: 0, z: 0 };
      let ux = axis.y * ref.z - axis.z * ref.y;
      let uy = axis.z * ref.x - axis.x * ref.z;
      let uz = axis.x * ref.y - axis.y * ref.x;
      const uLen = Math.hypot(ux, uy, uz) || 1;
      ux /= uLen; uy /= uLen; uz /= uLen;
      const vx = axis.y * uz - axis.z * uy;
      const vy = axis.z * ux - axis.x * uz;
      const vz = axis.x * uy - axis.y * ux;

      const ring0 = [];
      const ring1 = [];
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        ring0.push(project({
          x: p0.x + (ux * ca + vx * sa) * r0,
          y: p0.y + (uy * ca + vy * sa) * r0,
          z: p0.z + (uz * ca + vz * sa) * r0
        }, w, h));
        ring1.push(project({
          x: p1.x + (ux * ca + vx * sa) * r1,
          y: p1.y + (uy * ca + vy * sa) * r1,
          z: p1.z + (uz * ca + vz * sa) * r1
        }, w, h));
      }

      const strokeCol = o.stroke === null ? null : (o.stroke || null);
      for (let i = 0; i < segs; i++) {
        const ni = (i + 1) % segs;
        const a = ring0[i];
        const b = ring0[ni];
        const c = ring1[ni];
        const d = ring1[i];
        const zAvg = (a.z + b.z + c.z + d.z) * 0.25 + zBias;
        const lightWave = Math.cos(((i + 0.5) / segs) * Math.PI * 2 - 0.75);
        const shade = o.glassShine ? (lightWave > 0.55 ? 0.58 : lightWave * 0.2) : lightWave * 0.24;
        const faceAlpha = o.glassShine && lightWave > 0.58 ? clamp(alpha * 2.1, alpha, 0.5) : alpha;
        const fill = shadeColor(color, shade, faceAlpha);
        items.push({
          z: zAvg,
          draw: () => {
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.lineTo(c.x, c.y);
            ctx.lineTo(d.x, d.y);
            ctx.closePath();
            ctx.fillStyle = fill;
            ctx.fill();
            if (strokeCol) {
              ctx.strokeStyle = strokeCol;
              ctx.lineWidth = 0.7;
              ctx.stroke();
            }
            ctx.restore();
          }
        });
      }

      function pushCap(ring, shadeMod, strokeOverride) {
        let zSum = 0;
        for (let i = 0; i < ring.length; i++) zSum += ring[i].z;
        const zCap = zSum / ring.length + zBias - 0.2;
        const fill = shadeColor(color, shadeMod, clamp(alpha * 1.05, 0, 1));
        items.push({
          z: zCap,
          draw: () => {
            ctx.save();
            ctx.beginPath();
            ring.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            ctx.closePath();
            ctx.fillStyle = fill;
            ctx.fill();
            if (strokeOverride) {
              ctx.strokeStyle = strokeOverride;
              ctx.lineWidth = 1.2;
              ctx.stroke();
            }
            ctx.restore();
          }
        });
      }

      if (o.capBot) pushCap(ring0, -0.18, o.rimStroke || null);
      if (o.capTop || o.rimStroke) pushCap(ring1, 0.16, o.rimStroke || null);
    }

    function pushLabel3D(items, w, h, pt3d, text, opt) {
      const o = opt || {};
      const pr = project(pt3d, w, h);
      const rawColor = o.color || '#f8fafc';
      const isDarkText = luminance(rawColor) < 0.42;
      const font = o.font || '700 11px "Inter", "Noto Sans HK", sans-serif';
      const bg = isDarkText ? 'rgba(255, 255, 255, 0.90)' : 'rgba(15, 23, 42, 0.88)';
      const border = o.border || (isDarkText ? 'rgba(148, 163, 184, 0.55)' : 'rgba(148, 163, 184, 0.45)');

      items.push({
        z: pr.z - 25,
        draw: () => {
          ctx.save();
          ctx.font = font;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const tw = ctx.measureText(String(text)).width;
          const padX = 8;
          const boxW = tw + padX * 2;
          const boxH = 22;
          const rx = pr.x - boxW * 0.5;
          const ry = pr.y - boxH * 0.5;

          ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
          ctx.shadowBlur = 6;
          roundRectPath(ctx, rx, ry, boxW, boxH, 999);
          ctx.fillStyle = bg;
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.strokeStyle = border;
          ctx.lineWidth = 1.15;
          ctx.stroke();

          ctx.fillStyle = rawColor;
          ctx.fillText(String(text), pr.x, pr.y + 0.5);
          ctx.restore();
        }
      });
    }

    function focusPose(rotX, rotY, zoom, smooth) {
      const clampedX = clamp(rotX, -1.35, 1.35);
      const clampedZ = clamp(zoom === undefined ? 1.0 : zoom, 0.55, 2.2);
      if (smooth === false) {
        state.rotX = clampedX;
        state.rotY = rotY;
        state.zoom = clampedZ;
        target = null;
      } else {
        target = { rotX: clampedX, rotY, zoom: clampedZ };
      }
    }

    function resetView() {
      focusPose(defaults.rotX, defaults.rotY, defaults.zoom, true);
    }

    // Pointer interaction
    function onPointerDown(e) {
      dragging = true;
      target = null;
      lastX = e.clientX;
      lastY = e.clientY;
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      canvas.style.cursor = 'grabbing';
    }
    function onPointerMove(e) {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      state.rotY += dx * 0.0085;
      state.rotX = clamp(state.rotX + dy * 0.0085, -1.35, 1.35);
    }
    function onPointerUp(e) {
      if (!dragging) return;
      dragging = false;
      try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
      canvas.style.cursor = 'grab';
    }
    function onWheel(e) {
      e.preventDefault();
      target = null;
      state.zoom = clamp(state.zoom * (e.deltaY > 0 ? 0.93 : 1.07), 0.55, 2.2);
    }

    canvas.style.cursor = 'grab';
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => resize()) : null;
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement);
    window.addEventListener('resize', resize);
    resize();

    const api = {
      ctx,
      w: width,
      h: height,
      fitScale: 1,
      state,
      project,
      drawStageBase3D,
      drawSphere,
      drawGlowOrb,
      drawCometTrail,
      drawCross3D,
      drawBond,
      drawArrow3D,
      pushCylinder3D,
      pushBox3D,
      pushPoly3D,
      pushLabel3D
    };

    function frame(ts) {
      if (destroyed) return;
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      state.t += dt;

      if (target && !dragging) {
        const k = Math.min(1, dt * 6.5);
        state.rotX += (target.rotX - state.rotX) * k;
        state.rotY += (target.rotY - state.rotY) * k;
        state.zoom += (target.zoom - state.zoom) * k;
        if (
          Math.abs(target.rotX - state.rotX) < 0.002 &&
          Math.abs(target.rotY - state.rotY) < 0.002 &&
          Math.abs(target.zoom - state.zoom) < 0.002
        ) {
          target = null;
        }
      } else if (state.autoRotate && !dragging) {
        state.rotY += dt * 0.28;
      }

      updateTrig();
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawBackground(width, height);
      api.w = width;
      api.h = height;
      api.fitScale = clamp(Math.min(width / 620, height / 420), 0.62, 1.25);
      drawFn(api);
      ctx.restore();

      rafId = requestAnimationFrame(frame);
    }
    rafId = requestAnimationFrame(frame);

    return {
      state,
      focusPose,
      resetView,
      destroy() {
        destroyed = true;
        cancelAnimationFrame(rafId);
        if (ro) ro.disconnect();
        window.removeEventListener('resize', resize);
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerup', onPointerUp);
        canvas.removeEventListener('pointercancel', onPointerUp);
        canvas.removeEventListener('wheel', onWheel);
      }
    };
  }

  // ---------- 2. Interactive Periodic Table Backbone ----------
  const GROUP_HEADERS = [
    { col: 1, label: 'I' },
    { col: 2, label: 'II' },
    { col: 3, span: 10, labelZh: '過渡金屬 (Transition)', labelEn: 'Transition Metals' },
    { col: 13, label: 'III' },
    { col: 14, label: 'IV' },
    { col: 15, label: 'V' },
    { col: 16, label: 'VI' },
    { col: 17, label: 'VII' },
    { col: 18, label: '0' }
  ];

  function enegColor(val) {
    if (val === null || val === undefined) return { bg: '#f1f5f9', fg: '#64748b', bd: '#cbd5e1' };
    const t = clamp((val - 0.7) / (3.98 - 0.7), 0, 1);
    const hue = Math.round(215 - t * 208); // cool blue -> warm coral
    const sat = 78;
    const light = Math.round(92 - t * 28);
    return {
      bg: `hsl(${hue}, ${sat}%, ${light}%)`,
      fg: light < 70 ? '#ffffff' : '#0f172a',
      bd: `hsl(${hue}, ${sat - 10}%, ${Math.max(40, light - 18)}%)`
    };
  }

  function shellColor(count) {
    const palette = [
      { bg: '#e0f2fe', bd: '#38bdf8', fg: '#0c4a6e' },
      { bg: '#dcfce7', bd: '#4ade80', fg: '#14532d' },
      { bg: '#fef3c7', bd: '#fbbf24', fg: '#78350f' },
      { bg: '#ffe4e6', bd: '#fb7185', fg: '#881337' },
      { bg: '#ede9fe', bd: '#a78bfa', fg: '#4c1d95' },
      { bg: '#cffafe', bd: '#22d3ee', fg: '#164e63' },
      { bg: '#fae8ff', bd: '#e879f9', fg: '#701a75' }
    ];
    return palette[clamp(count - 1, 0, palette.length - 1)];
  }

  function renderPeriodicTable(container, opts) {
    if (!container || !window.CHEM_DATA) return;
    const { ELEMENTS } = window.CHEM_DATA;
    const o = opts || {};
    const zh = o.lang === 'zh';
    const mode = o.mode || 'category';
    const rows = o.rows || [1, 2, 3, 4];
    const rowSet = new Set(rows);
    const showFBlock = Boolean(o.showFBlock);
    const highlightFn = o.highlightFn || null;
    const selectedSym = o.selectedSym || null;
    const selectedSymB = o.selectedSymB || null;
    const pulseSet = new Set(o.pulseSyms || []);
    const onSelect = o.onSelect || (() => {});

    const grid = document.createElement('div');
    grid.className = 'pt-grid';

    // Group Header Row
    GROUP_HEADERS.forEach((h) => {
      const hd = document.createElement('div');
      hd.className = 'pt-group-hdr';
      hd.style.gridRow = '1';
      hd.style.gridColumn = h.span ? `${h.col} / span ${h.span}` : String(h.col);
      hd.textContent = h.label || (zh ? h.labelZh : h.labelEn);
      grid.appendChild(hd);
    });

    function buildCell(el, gridRow, gridCol) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pt-cell';
      btn.dataset.sym = el.sym;
      btn.style.gridRow = String(gridRow);
      btn.style.gridColumn = String(gridCol);

      if (mode === 'category') {
        btn.classList.add(`cat-${el.cat}`);
      } else if (mode === 'shells') {
        const sc = shellColor(el.shells.length);
        btn.style.background = sc.bg;
        btn.style.borderColor = sc.bd;
        btn.style.color = sc.fg;
      } else if (mode === 'eneg') {
        const ec = enegColor(el.eneg);
        btn.style.background = ec.bg;
        btn.style.borderColor = ec.bd;
        btn.style.color = ec.fg;
      }

      if (highlightFn && !highlightFn(el)) btn.classList.add('pt-dim');
      if (el.sym === selectedSym) btn.classList.add('pt-selected');
      if (el.sym === selectedSymB) btn.classList.add('pt-selected-b');
      if (pulseSet.has(el.sym)) btn.classList.add('pt-pulse');

      const meta = mode === 'shells'
        ? (el.shells.length <= 4 ? el.shells.join(',') : `${el.shells.length}s·${el.shells[el.shells.length - 1]}e`)
        : mode === 'eneg'
          ? (el.eneg !== null ? el.eneg.toFixed(1) : '—')
          : el.ram.toFixed(el.ram < 20 ? 1 : 0);

      btn.title = `${el.z} ${el.sym} · ${el.en} (${el.zh}) · RAM ${el.ram} · ${el.shells.join(',')}`;
      btn.innerHTML = `<span class="pt-z">${el.z}</span><span class="pt-sym">${el.sym}</span><span class="pt-meta">${meta}</span>`;
      btn.addEventListener('click', () => onSelect(el));
      return btn;
    }

    ELEMENTS.forEach((el) => {
      if (!rowSet.has(el.p)) return;
      if (el.cat === 'lanthanide' || el.cat === 'actinide') return;
      const gridRow = el.p + 1;
      // HKDSE convention: Hydrogen sits in Period 1 centre (column 10), NO group
      const gridCol = el.sym === 'H' ? 10 : el.g;
      grid.appendChild(buildCell(el, gridRow, gridCol));
    });

    if (showFBlock) {
      if (rowSet.has(6)) {
        const lanMark = document.createElement('div');
        lanMark.className = 'pt-cell pt-fblock-marker cat-lanthanide';
        lanMark.style.gridRow = '7';
        lanMark.style.gridColumn = '3';
        lanMark.innerHTML = `<span class="pt-sym">57–71</span><span class="pt-meta">${zh ? '鑭系' : 'La–Lu'}</span>`;
        grid.appendChild(lanMark);
      }
      if (rowSet.has(7)) {
        const actMark = document.createElement('div');
        actMark.className = 'pt-cell pt-fblock-marker cat-actinide';
        actMark.style.gridRow = '8';
        actMark.style.gridColumn = '3';
        actMark.innerHTML = `<span class="pt-sym">89–103</span><span class="pt-meta">${zh ? '錒系' : 'Ac–Lr'}</span>`;
        grid.appendChild(actMark);
      }

      const sep = document.createElement('div');
      sep.className = 'pt-fblock-gap';
      sep.style.gridRow = '9';
      sep.style.gridColumn = '1 / span 18';
      grid.appendChild(sep);

      const lanLbl = document.createElement('div');
      lanLbl.className = 'pt-fblock-lbl';
      lanLbl.style.gridRow = '10';
      lanLbl.style.gridColumn = '1 / span 3';
      lanLbl.textContent = zh ? '鑭系 (57–71)' : 'Lanthanides';
      grid.appendChild(lanLbl);

      const actLbl = document.createElement('div');
      actLbl.className = 'pt-fblock-lbl';
      actLbl.style.gridRow = '11';
      actLbl.style.gridColumn = '1 / span 3';
      actLbl.textContent = zh ? '錒系 (89–103)' : 'Actinides';
      grid.appendChild(actLbl);

      ELEMENTS.filter((e) => e.cat === 'lanthanide').forEach((el, idx) => {
        grid.appendChild(buildCell(el, 10, 4 + idx));
      });
      ELEMENTS.filter((e) => e.cat === 'actinide').forEach((el, idx) => {
        grid.appendChild(buildCell(el, 11, 4 + idx));
      });
    }

    container.innerHTML = '';
    const scrollWrap = document.createElement('div');
    scrollWrap.className = 'pt-scroll';
    scrollWrap.appendChild(grid);
    container.appendChild(scrollWrap);
  }

  // ---------- 3. Guided Tour Timeline & Audio Choreography ----------
  function createGuidedTour(cfg) {
    const {
      dockEl,
      getLang,
      onEnterChapter,
      onCueChange,
      chapters
    } = cfg;

    let isOpen = false;
    let chIdx = 0;
    let playing = false;
    let voEnabled = false;
    let voLang = null; // null follows UI lang ('yue' for zh, 'en' for en); user can pick 'yue' | 'cmn' | 'en'
    let elapsed = 0;
    let duration = 18;
    let timerId = null;
    let lastTick = 0;
    let firedCueIdx = new Set();
    let audioEl = null;
    let usingAudio = false;
    let focusEl = null;
    const audioAvailability = new Map();

    function activeVoLang() {
      if (voLang === 'yue' || voLang === 'cmn' || voLang === 'en') return voLang;
      return getLang() === 'zh' ? 'yue' : 'en';
    }

    function clearFocusHighlight() {
      if (focusEl) {
        focusEl.classList.remove('tour-focus-ring');
        focusEl = null;
      }
    }

    function applyFocusHighlight(selector) {
      clearFocusHighlight();
      if (!selector) return;
      const el = document.querySelector(selector);
      if (el) {
        el.classList.add('tour-focus-ring');
        focusEl = el;
      }
    }

    function stopSpeech() {
      try {
        if (window.speechSynthesis) window.speechSynthesis.cancel();
      } catch (_) {}
    }

    function stopAudio() {
      if (audioEl) {
        try {
          audioEl.pause();
          audioEl.src = '';
        } catch (_) {}
        audioEl = null;
      }
      usingAudio = false;
      stopSpeech();
    }

    function stopTimer() {
      if (timerId !== null) {
        clearInterval(timerId);
        timerId = null;
      }
    }

    function getChapterDuration(ch) {
      if (ch.silentSec && Number.isFinite(ch.silentSec)) return ch.silentSec;
      const cues = ch.cues || [];
      const maxAt = cues.reduce((m, c) => Math.max(m, c.at || 0), 0);
      return Math.max(16, maxAt + 5);
    }

    function getCueTime(cue, dur) {
      if (usingAudio && cue.pct !== undefined && Number.isFinite(cue.pct)) {
        return cue.pct * dur;
      }
      if (cue.at !== undefined && Number.isFinite(cue.at)) {
        return cue.at;
      }
      return (cue.pct || 0) * dur;
    }

    function getAudioUrl(ch) {
      const lang = activeVoLang();
      if (lang === 'en') return ch.audioEn || ch.audioYue || ch.audioZh || '';
      if (lang === 'cmn') return ch.audioCmn || ch.audioYue || ch.audioZh || '';
      return ch.audioYue || ch.audioZh || '';
    }

    function getVoScript(ch) {
      const lang = activeVoLang();
      if (lang === 'en') return { text: ch.voEn || ch.textEn || ch.textZh || '', locale: 'en-GB' };
      if (lang === 'cmn') return { text: ch.voCmn || ch.voYue || ch.voZh || ch.textZh || '', locale: 'zh-TW' };
      return { text: ch.voYue || ch.voZh || ch.textZh || '', locale: 'zh-HK' };
    }

    function highlightKeywords(text, kws) {
      let out = escapeHtml(text || '');
      if (!Array.isArray(kws) || !kws.length) return out;
      const sorted = [...kws].filter(Boolean).sort((a, b) => b.length - a.length);
      sorted.forEach((kw) => {
        const escKw = escapeHtml(kw).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        out = out.replace(new RegExp(escKw, 'g'), `<span class="k">${escapeHtml(kw)}</span>`);
      });
      return out;
    }

    function fireDueCues(ch, t) {
      const cues = ch.cues || [];
      cues.forEach((cue, i) => {
        const triggerAt = getCueTime(cue, duration);
        if (t >= triggerAt && !firedCueIdx.has(i)) {
          firedCueIdx.add(i);
          if (typeof cue.run === 'function') cue.run();
          if (typeof onCueChange === 'function') onCueChange(cue);
          if (cue.focus) applyFocusHighlight(cue.focus);
        }
      });
    }

    function updateProgressUI() {
      if (!dockEl) return;
      const pct = duration > 0 ? clamp((elapsed / duration) * 100, 0, 100) : 0;
      const fill = dockEl.querySelector('.tour-progress-fill');
      if (fill) fill.style.width = `${pct.toFixed(1)}%`;
      const tm = dockEl.querySelector('.tour-time');
      if (tm) tm.textContent = `${elapsed.toFixed(0)}s / ${Math.ceil(duration)}s`;
      const playBtn = dockEl.querySelector('#tourBtnPlay');
      if (playBtn) {
        const zh = getLang() === 'zh';
        playBtn.textContent = playing ? (zh ? '⏸ 暫停' : '⏸ Pause') : (zh ? '▶ 播放' : '▶ Play');
      }
    }

    function speakFallback(ch) {
      if (!voEnabled || !window.speechSynthesis) return;
      stopSpeech();
      const { text, locale } = getVoScript(ch);
      if (!text) return;
      try {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = locale;
        u.rate = 0.96;
        window.speechSynthesis.speak(u);
      } catch (_) {}
    }

    function startTimerLoop(ch) {
      stopTimer();
      lastTick = Date.now();
      timerId = setInterval(() => {
        if (!playing || !isOpen) return;
        const now = Date.now();
        if (usingAudio && audioEl && !audioEl.paused) {
          elapsed = audioEl.currentTime || elapsed;
          if (audioEl.duration && Number.isFinite(audioEl.duration)) duration = audioEl.duration;
        } else {
          elapsed += (now - lastTick) / 1000;
        }
        lastTick = now;
        fireDueCues(ch, elapsed);
        if (elapsed >= duration) {
          elapsed = duration;
          playing = false;
          stopTimer();
        }
        updateProgressUI();
      }, 150);
    }

    async function checkAudioExists(url) {
      if (!url) return false;
      if (audioAvailability.has(url)) return audioAvailability.get(url);
      // Skip automatic HEAD probing when VO is muted to avoid 404 console noise
      if (!voEnabled) return false;
      try {
        const res = await fetch(url, { method: 'HEAD' });
        const ok = res.ok;
        audioAvailability.set(url, ok);
        return ok;
      } catch (_) {
        audioAvailability.set(url, false);
        return false;
      }
    }

    async function startPlayback() {
      const ch = chapters[chIdx];
      if (!ch) return;
      if (elapsed >= duration - 0.1) {
        elapsed = 0;
        firedCueIdx.clear();
      }
      playing = true;
      updateProgressUI();
      fireDueCues(ch, elapsed);

      const audioUrl = voEnabled ? getAudioUrl(ch) : '';
      if (voEnabled && audioUrl) {
        const exists = await checkAudioExists(audioUrl);
        if (!playing || !isOpen || chapters[chIdx] !== ch) return;
        if (exists) {
          stopAudio();
          audioEl = new Audio(audioUrl);
          audioEl.currentTime = elapsed;
          usingAudio = true;
          audioEl.addEventListener('loadedmetadata', () => {
            if (audioEl && Number.isFinite(audioEl.duration)) duration = audioEl.duration;
          });
          audioEl.addEventListener('ended', () => {
            playing = false;
            updateProgressUI();
          });
          audioEl.play().catch(() => {
            usingAudio = false;
            speakFallback(ch);
          });
          startTimerLoop(ch);
          return;
        }
        speakFallback(ch);
      } else if (voEnabled) {
        speakFallback(ch);
      }

      startTimerLoop(ch);
    }

    function pausePlayback() {
      playing = false;
      stopTimer();
      if (audioEl) {
        try { audioEl.pause(); } catch (_) {}
      }
      stopSpeech();
      updateProgressUI();
    }

    function enterChapter(idx, autoPlay) {
      chIdx = clamp(idx, 0, chapters.length - 1);
      stopTimer();
      stopAudio();
      firedCueIdx.clear();
      elapsed = 0;
      const ch = chapters[chIdx];
      duration = getChapterDuration(ch);
      playing = false;

      if (typeof onEnterChapter === 'function') onEnterChapter(ch);
      if (ch.cues && ch.cues.length) {
        fireDueCues(ch, 0);
      } else if (typeof onCueChange === 'function') {
        onCueChange(null);
      }
      if (ch.focus && !firedCueIdx.size) applyFocusHighlight(ch.focus);
      render();
      if (autoPlay) startPlayback();
    }

    function render() {
      if (!dockEl) return;
      dockEl.classList.toggle('open', isOpen);
      if (!isOpen) {
        dockEl.innerHTML = '';
        return;
      }
      const ch = chapters[chIdx];
      const zh = getLang() === 'zh';
      const curVo = activeVoLang();
      const title = zh ? ch.titleZh : ch.titleEn;
      const text = highlightKeywords(zh ? ch.textZh : ch.textEn, zh ? ch.kwZh : ch.kwEn);
      const pct = duration > 0 ? clamp((elapsed / duration) * 100, 0, 100) : 0;

      dockEl.innerHTML = `
        <div class="tour-head">
          <div class="tour-steps">
            ${chapters.map((c, i) => {
              const lbl = zh ? c.shortZh : c.shortEn;
              const pillText = /^\d+\./.test(String(lbl || '')) ? lbl : `${i + 1}. ${lbl}`;
              return `
              <button type="button" class="tour-step-pill ${i === chIdx ? 'active' : ''}" data-tch="${i}">
                ${escapeHtml(pillText)}
              </button>
            `;
            }).join('')}
          </div>
          <div class="tour-head-actions">
            <div class="lang-seg tour-vo-seg" role="group" aria-label="Voice Language">
              <button type="button" class="${curVo === 'yue' ? 'active' : ''}" data-tvo="yue">粵</button>
              <button type="button" class="${curVo === 'cmn' ? 'active' : ''}" data-tvo="cmn">普</button>
              <button type="button" class="${curVo === 'en' ? 'active' : ''}" data-tvo="en">EN</button>
            </div>
            <button type="button" class="pill-btn ${voEnabled ? 'active' : ''}" id="tourBtnVo" title="${zh ? '語音朗讀' : 'Voice'}">
              ${voEnabled ? '🔊' : '🔇'} ${zh ? '語音' : 'VO'}
            </button>
            <button type="button" class="pill-btn" id="tourBtnClose" aria-label="Close">✕</button>
          </div>
        </div>
        <div class="tour-body">
          <div class="tour-title-row">
            <strong>${escapeHtml(title)}</strong>
            <span class="tour-time">${elapsed.toFixed(0)}s / ${Math.ceil(duration)}s</span>
          </div>
          <p class="tour-text">${text}</p>
          <div class="tour-timeline">
            <div class="tour-progress-bar">
              <div class="tour-progress-fill" style="width:${pct.toFixed(1)}%"></div>
            </div>
            <div class="tour-cues">
              ${(ch.cues || []).map((cue, ci) => `
                <button type="button" class="chip" data-tcue="${ci}">
                  ${Math.round(getCueTime(cue, duration))}s · ${escapeHtml(zh ? cue.badgeZh : cue.badgeEn)}
                </button>
              `).join('')}
            </div>
          </div>
          <div class="tour-foot">
            <div class="tour-controls">
              <button type="button" class="pill-btn" id="tourBtnPrev" ${chIdx === 0 ? 'disabled' : ''}>← ${zh ? '上一站' : 'Prev'}</button>
              <button type="button" class="tour-cta" id="tourBtnPlay">${playing ? (zh ? '⏸ 暫停' : '⏸ Pause') : (zh ? '▶ 播放' : '▶ Play')}</button>
              <button type="button" class="pill-btn" id="tourBtnReplay">↺ ${zh ? '重播' : 'Replay'}</button>
              <button type="button" class="pill-btn" id="tourBtnNext" ${chIdx === chapters.length - 1 ? 'disabled' : ''}>${zh ? '下一站' : 'Next'} →</button>
            </div>
            <div class="tour-quick-actions">
              ${(ch.actions || []).map((a, ai) => `
                <button type="button" class="chip" data-tact="${ai}">${escapeHtml(zh ? a.labelZh : a.labelEn)}</button>
              `).join('')}
            </div>
          </div>
        </div>
      `;

      dockEl.querySelectorAll('[data-tch]').forEach((b) => {
        b.addEventListener('click', () => enterChapter(Number(b.dataset.tch), true));
      });
      dockEl.querySelectorAll('[data-tvo]').forEach((b) => {
        b.addEventListener('click', () => {
          voLang = b.dataset.tvo;
          stopAudio();
          render();
          if (voEnabled && playing) startPlayback();
        });
      });
      dockEl.querySelectorAll('[data-tcue]').forEach((b) => {
        b.addEventListener('click', () => {
          const ci = Number(b.dataset.tcue);
          const cue = (ch.cues || [])[ci];
          if (!cue) return;
          elapsed = getCueTime(cue, duration);
          firedCueIdx.clear();
          for (let k = 0; k < ci; k++) firedCueIdx.add(k);
          firedCueIdx.add(ci);
          if (typeof cue.run === 'function') cue.run();
          if (typeof onCueChange === 'function') onCueChange(cue);
          if (cue.focus) applyFocusHighlight(cue.focus);
          updateProgressUI();
        });
      });
      dockEl.querySelectorAll('[data-tact]').forEach((b) => {
        b.addEventListener('click', () => {
          const act = (ch.actions || [])[Number(b.dataset.tact)];
          if (act && typeof act.run === 'function') act.run();
        });
      });
      dockEl.querySelector('#tourBtnClose').addEventListener('click', close);
      dockEl.querySelector('#tourBtnPrev').addEventListener('click', () => enterChapter(chIdx - 1, true));
      dockEl.querySelector('#tourBtnNext').addEventListener('click', () => enterChapter(chIdx + 1, true));
      dockEl.querySelector('#tourBtnReplay').addEventListener('click', () => enterChapter(chIdx, true));
      dockEl.querySelector('#tourBtnPlay').addEventListener('click', () => {
        if (playing) pausePlayback();
        else startPlayback();
      });
      dockEl.querySelector('#tourBtnVo').addEventListener('click', () => {
        voEnabled = !voEnabled;
        if (!voEnabled) stopAudio();
        render();
        if (voEnabled && playing) startPlayback();
      });
    }

    function open(idx) {
      isOpen = true;
      enterChapter(idx === undefined ? 0 : idx, false);
    }

    function go(idx) {
      if (!isOpen) isOpen = true;
      enterChapter(idx === undefined ? 0 : idx, true);
    }

    function close() {
      isOpen = false;
      playing = false;
      stopTimer();
      stopAudio();
      clearFocusHighlight();
      if (typeof onCueChange === 'function') onCueChange(null);
      render();
    }

    return { open, close, go, render };
  }

  // ---------- 4. S3-Chem & HKDSE Reference Toolbox Modal ----------
  const TOOL_META = {
    periodicTable: {
      icon: '🧬', zh: '週期表主軸 (118 元素)', en: 'Periodic Table Backbone',
      descZh: '電子層數＝週期；最外層 e⁻＝族；H 不屬任何族、He 屬第 0 族。',
      descEn: 'Shells = Period; outermost e⁻ = Group; H has NO group, He is Group 0.',
      mode: 'atoms'
    },
    atomNinja: {
      icon: '⚛️', zh: '原子結構與 3D 電子層', en: '3D Bohr Atom Lab',
      descZh: '觀察 K (2,8,8,1) 與 Ca (2,8,8,2) 的第 4 層填充規則。',
      descEn: 'Inspect 4th-shell filling rules for K (2,8,8,1) and Ca (2,8,8,2).',
      mode: 'atoms'
    },
    isotopeWs: {
      icon: '⚖️', zh: '同位素 RAM 計算器', en: 'Isotope RAM Calculator',
      descZh: '以 ¹²C = 12.00 為基準計算加權平均 RAM（無單位）。',
      descEn: 'Weighted average RAM relative to ¹²C = 12.00 (no units).',
      mode: 'atoms'
    },
    ionicPuzzle: {
      icon: '⚡', zh: '離子鍵電子轉移', en: 'Ionic Bonding Lab',
      descZh: '電子轉移、離子命名與多原子離子（如 NH₄NO₃）實戰。',
      descEn: 'Electron transfer, naming rules & polyatomic ions (e.g. NH₄NO₃).',
      mode: 'ionic'
    },
    covalentPuzzle: {
      icon: '🔗', zh: '共價鍵與配位鍵', en: 'Covalent & Dative Bonds',
      descZh: '電子點叉圖、NH₄⁺/H₃O⁺/BF₄⁻ 配位鍵與離域電子海。',
      descEn: 'Dot-and-cross diagrams, dative bonds & delocalised electron sea.',
      mode: 'covalent'
    },
    microSandbox: {
      icon: '💎', zh: '四大晶體結構對決', en: '4 Crystal Structures',
      descZh: '比較離子、巨型共價、簡單分子及金屬結構的熔點與導電性。',
      descEn: 'Compare m.p. and conductivity across all 4 bonding/structure types.',
      mode: 'structures'
    },
    flameTest: {
      icon: '🔥', zh: '焰色試驗速查', en: 'Flame Test Quick Ref',
      descZh: 'K⁺ 淡紫 · Na⁺ 金黃 · Ca²⁺ 磚紅 · Cu²⁺ 藍綠。',
      descEn: 'K⁺ lilac · Na⁺ golden yellow · Ca²⁺ brick-red · Cu²⁺ bluish-green.',
      mode: 'ionic'
    },
    mw1Quiz: {
      icon: '🎯', zh: 'HKDSE 實戰自測 (36 題)', en: 'HKDSE Self-Test (36Q)',
      descZh: '包含 10 題週期表點選題與 26 題 DSE 選擇題及詳解。',
      descEn: '10 Periodic Table click questions + 26 MCQs with explanations.',
      mode: 'quiz'
    },
    noteMW1: {
      icon: '📘', zh: 'Topic II 重點速記卡', en: 'Topic II Cheat Sheet',
      descZh: '整理必考例外：Be 共價性、Hg 液態金屬、石墨導電、HCl(aq) 電離。',
      descEn: 'Key exceptions: Be covalent, liquid Hg, graphite, aqueous HCl.',
      mode: 'structures'
    }
  };

  function mountToolboxModal(backdropEl, toolKeys, getLang) {
    let isOpen = false;

    function switchMode(mode) {
      const tab = document.querySelector(`#modeTabs .mode-tab[data-mode="${mode}"]`);
      if (tab) tab.click();
      close();
    }

    function render() {
      if (!backdropEl) return;
      backdropEl.classList.toggle('open', isOpen);
      if (!isOpen) {
        backdropEl.innerHTML = '';
        return;
      }
      const zh = getLang() === 'zh';
      const cards = (toolKeys || []).map((key) => {
        const m = TOOL_META[key];
        if (!m) return '';
        return `
          <button type="button" class="tb-card" data-tbmode="${m.mode}">
            <div class="tb-card-top">
              <span class="tb-icon">${m.icon}</span>
              <span class="tb-title">${escapeHtml(zh ? m.zh : m.en)}</span>
            </div>
            <div class="tb-desc">${escapeHtml(zh ? m.descZh : m.descEn)}</div>
          </button>
        `;
      }).join('');

      backdropEl.innerHTML = `
        <div class="modal-dialog" role="dialog" aria-modal="true" aria-label="Topic Labs & Notes">
          <div class="modal-head">
            <div>
              <h3>🧪 ${zh ? '課題實驗與筆記 (Topic Labs & Notes)' : 'Topic Labs & Notes'}</h3>
              <p>${zh ? '快速跳轉互動模組與常考速查表' : 'Quick jump to interactive labs & exam reference tables'}</p>
            </div>
            <button type="button" class="pill-btn" id="tbCloseBtn" aria-label="Close">✕ ${zh ? '關閉' : 'Close'}</button>
          </div>
          <div class="tb-grid">${cards}</div>
          <div class="tb-ref-grid">
            <div class="dse-box good">
              <div class="dse-box-title">🔥 ${zh ? '焰色試驗 (Flame Test)' : 'Flame Test Colours'}</div>
              <table class="chem-table">
                <tr><td><strong>K⁺</strong></td><td>${zh ? '淡紫色 (Lilac)' : 'Lilac'}</td></tr>
                <tr><td><strong>Na⁺</strong></td><td>${zh ? '金黃色 (Golden yellow)' : 'Golden yellow'}</td></tr>
                <tr><td><strong>Ca²⁺</strong></td><td>${zh ? '磚紅色 (Brick-red)' : 'Brick-red'}</td></tr>
                <tr><td><strong>Cu²⁺</strong></td><td>${zh ? '藍綠色 (Bluish-green)' : 'Bluish-green'}</td></tr>
              </table>
            </div>
            <div class="dse-box">
              <div class="dse-box-title">🧪 ${zh ? '常見有色離子與例外' : 'Coloured Ions & Exceptions'}</div>
              <table class="chem-table">
                <tr><td><strong>Cu²⁺(aq)</strong></td><td>${zh ? '藍色 (Blue)' : 'Blue'}</td></tr>
                <tr><td><strong>Fe²⁺ / Fe³⁺</strong></td><td>${zh ? '淡綠 / 黃棕' : 'Pale green / Yellow-brown'}</td></tr>
                <tr><td><strong>MnO₄⁻</strong></td><td>${zh ? '紫色 (Purple)' : 'Purple'}</td></tr>
                <tr><td><strong>Cr₂O₇²⁻</strong></td><td>${zh ? '橙色 (Orange)' : 'Orange'}</td></tr>
              </table>
            </div>
          </div>
        </div>
      `;

      backdropEl.querySelector('#tbCloseBtn').addEventListener('click', close);
      backdropEl.querySelectorAll('[data-tbmode]').forEach((b) => {
        b.addEventListener('click', () => switchMode(b.dataset.tbmode));
      });
    }

    function onKeyDown(e) {
      if (e.key === 'Escape' && isOpen) close();
    }

    if (backdropEl) {
      backdropEl.addEventListener('click', (e) => {
        if (e.target === backdropEl) close();
      });
    }
    window.addEventListener('keydown', onKeyDown);

    function open() {
      isOpen = true;
      render();
    }
    function close() {
      isOpen = false;
      render();
    }
    return { open, close };
  }

  window.GUIDE_ENGINE = {
    renderPeriodicTable,
    create3DStage,
    createGuidedTour,
    mountToolboxModal
  };
})();
