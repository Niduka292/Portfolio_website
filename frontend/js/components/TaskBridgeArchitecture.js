import {
  CANVAS_BOUNDS,
  ARCHITECTURE_GROUPS,
  LAYER_BANDS,
  ARCHITECTURE_NODES,
  ARCHITECTURE_EDGES,
  REQUEST_FLOW_STEPS,
  UNDER_DEVELOPMENT_ITEMS
} from './taskbridge-architecture-data.js?v=arch-1';

const ICON_MARKUP = {
  browser: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18"/><circle cx="7" cy="6.5" r=".7" fill="currentColor"/><circle cx="10" cy="6.5" r=".7" fill="currentColor"/></svg>`,
  nextjs: `<img src="../assets/next-js.png" alt="" loading="lazy">`,
  nginx: `<svg viewBox="0 0 24 24" fill="none"><polygon points="12,2 21,7 21,17 12,22 3,17 3,7" stroke="#22c55e" stroke-width="1.8" fill="rgba(34,197,94,0.12)"/><path d="M8.5 16V8l7 8V8" stroke="#4ade80" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  kong: `<svg viewBox="0 0 24 24" fill="none"><path d="M4 17l4.2-6.2L12 13l4.6-6L20 11.5V17h-3.6l-1.4-2.3-3.2 2.3H4z" stroke="#38bdf8" stroke-width="1.7" fill="rgba(56,189,248,0.14)" stroke-linejoin="round"/><circle cx="16.5" cy="6.5" r="1.5" fill="#38bdf8"/></svg>`,
  spring: `<img src="../assets/springboot.png" alt="" loading="lazy">`,
  postgres: `<img src="../assets/postgresql.png" alt="" class="arch-icon-pg" loading="lazy">`,
  redis: `<svg viewBox="0 0 24 24" fill="none"><ellipse cx="12" cy="7.5" rx="8" ry="3.2" stroke="#f87171" stroke-width="1.7" fill="rgba(248,113,113,0.14)"/><path d="M4 12c0 1.8 3.6 3.2 8 3.2s8-1.4 8-3.2" stroke="#f87171" stroke-width="1.7"/><path d="M4 16.5c0 1.8 3.6 3.2 8 3.2s8-1.4 8-3.2" stroke="#f87171" stroke-width="1.7"/><path d="M4 7.5v9M20 7.5v9" stroke="#f87171" stroke-width="1.7"/></svg>`,
  node: `<img src="../assets/nodejs.png" alt="" loading="lazy">`,
  review: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 3 14.9 8.9 21.4 9.8 16.7 14.4 17.8 20.8 12 17.8 6.2 20.8 7.3 14.4 2.6 9.8 9.1 8.9 12 3"/></svg>`
};

// Distribute multiple edge anchors evenly along a node edge so arrows never stack on top of each other.
function buildPortOffsets(edges) {
  const buckets = new Map();
  const register = (nodeId, side, edgeId, role) => {
    const key = `${nodeId}:${side}`;
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(`${edgeId}:${role}`);
  };
  edges.forEach(edge => {
    register(edge.source, edge.sourceSide, edge.id, 'source');
    register(edge.target, edge.targetSide, edge.id, 'target');
  });

  const offsets = new Map();
  buckets.forEach((items, key) => {
    items.forEach((item, index) => {
      const ratio = items.length === 1 ? 0.5 : (index + 1) / (items.length + 1);
      offsets.set(`${key}:${item}`, ratio);
    });
  });
  return offsets;
}

function getAnchor(node, side, ratio) {
  if (side === 'top') return { x: node.x + node.width * ratio, y: node.y };
  if (side === 'bottom') return { x: node.x + node.width * ratio, y: node.y + node.height };
  if (side === 'left') return { x: node.x, y: node.y + node.height * ratio };
  return { x: node.x + node.width, y: node.y + node.height * ratio };
}

function computeBezierPath(p1, side1, p2, side2) {
  const dx = Math.abs(p2.x - p1.x);
  const dy = Math.abs(p2.y - p1.y);
  const curve = Math.max(44, Math.min(110, Math.max(dx, dy) * 0.42));

  const ctrl = (p, side) => {
    if (side === 'top') return { x: p.x, y: p.y - curve };
    if (side === 'bottom') return { x: p.x, y: p.y + curve };
    if (side === 'left') return { x: p.x - curve, y: p.y };
    return { x: p.x + curve, y: p.y };
  };

  const c1 = ctrl(p1, side1);
  const c2 = ctrl(p2, side2);
  const d = `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;

  // Cubic Bezier midpoint at t = 0.5 for label placement
  const midX = 0.125 * p1.x + 0.375 * c1.x + 0.375 * c2.x + 0.125 * p2.x;
  const midY = 0.125 * p1.y + 0.375 * c1.y + 0.375 * c2.y + 0.125 * p2.y;

  return { d, midX, midY };
}

export function mountTaskBridgeArchitecture(container) {
  if (!container) return () => {};

  const nodeMap = new Map(ARCHITECTURE_NODES.map(n => [n.id, n]));
  const devMap = new Map(UNDER_DEVELOPMENT_ITEMS.map(d => [d.id, d]));
  const portOffsets = buildPortOffsets(ARCHITECTURE_EDGES);

  const state = {
    scale: 1,
    tx: 0,
    ty: 0,
    minScale: 0.45,
    maxScale: 1.65,
    selectedId: null,
    showDev: true,
    flowActive: false,
    flowStepIndex: 0,
    flowProgress: 0,
    flowRaf: 0,
    flowLastTime: 0,
    isPanning: false,
    panStartX: 0,
    panStartY: 0,
    panOriginX: 0,
    panOriginY: 0
  };

  container.innerHTML = `
    <div class="arch-shell" id="deployment-architecture">
      <div class="arch-header-row">
        <div>
          <span class="arch-eyebrow">System Design &amp; Cloud Topology</span>
          <h2 class="section-heading arch-heading">TaskBridge — Deployment Architecture</h2>
          <p class="arch-subtitle">An overview of the cloud infrastructure, API gateway, backend microservices, and data layer powering TaskBridge.</p>
        </div>

        <div class="arch-toolbar" role="toolbar" aria-label="Architecture diagram controls">
          <button type="button" class="arch-btn arch-btn--primary" data-action="toggle-flow" aria-pressed="false">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>
            <span data-flow-label>Show Request Flow</span>
          </button>
          <button type="button" class="arch-btn" data-action="toggle-dev" aria-pressed="true">
            <span data-dev-label>Hide Under Development</span>
          </button>
          <div class="arch-zoom-group" role="group" aria-label="Zoom and view controls">
            <button type="button" class="arch-icon-btn" data-action="zoom-out" title="Zoom out" aria-label="Zoom out">−</button>
            <span class="arch-zoom-readout" data-zoom-readout aria-live="polite">100%</span>
            <button type="button" class="arch-icon-btn" data-action="zoom-in" title="Zoom in" aria-label="Zoom in">+</button>
            <button type="button" class="arch-icon-btn" data-action="fit" title="Fit to screen" aria-label="Fit to screen">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
            </button>
            <button type="button" class="arch-icon-btn" data-action="reset" title="Reset view" aria-label="Reset view">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Legend & Status Bar -->
      <div class="arch-legend" aria-label="Diagram legend">
        <span class="arch-legend-item"><span class="arch-dot arch-dot--live"></span>Deployed / Operational</span>
        <span class="arch-legend-item"><span class="arch-line arch-line--sync"></span>HTTPS / REST / SQL</span>
        <span class="arch-legend-item"><span class="arch-line arch-line--event"></span>Async Event (Redis)</span>
        <span class="arch-legend-item"><span class="arch-dot arch-dot--dev"></span>Under Development (Isolated)</span>
        <span class="arch-legend-hint">Click any node to inspect · Drag to pan</span>
      </div>

      <!-- Live Request Flow Status Banner (hidden until activated) -->
      <div class="arch-flow-banner" data-flow-banner hidden role="status" aria-live="polite">
        <span class="arch-flow-pill">Request Flow</span>
        <strong data-flow-title></strong>
        <span class="arch-flow-detail" data-flow-detail></span>
      </div>

      <!-- Interactive Canvas + Inspector Wrapper -->
      <div class="arch-workspace">
        <div class="arch-viewport" data-viewport tabindex="0" aria-label="Interactive TaskBridge deployment architecture diagram. Click a component node to inspect details.">
          <div class="arch-stage" data-stage style="width:${CANVAS_BOUNDS.width}px;height:${CANVAS_BOUNDS.height}px;">
            <!-- Infrastructure Group Containers -->
            ${ARCHITECTURE_GROUPS.map(g => `
              <div class="arch-group arch-group--${g.tone}" style="left:${g.x}px;top:${g.y}px;width:${g.width}px;height:${g.height}px;">
                <div class="arch-group-label">
                  <span>${g.label}</span>
                  <span class="arch-group-sublabel">${g.sublabel}</span>
                </div>
              </div>
            `).join('')}

            <!-- Subtle Layer Bands Inside EC2 -->
            ${LAYER_BANDS.map(b => `
              <div class="arch-band" style="left:${b.x}px;top:${b.y}px;width:${b.width}px;height:${b.height}px;">
                <span class="arch-band-label">${b.label}</span>
              </div>
            `).join('')}

            <!-- SVG Edges & Animated Request Flow Packet Layer -->
            <svg class="arch-edges-svg" width="${CANVAS_BOUNDS.width}" height="${CANVAS_BOUNDS.height}" viewBox="0 0 ${CANVAS_BOUNDS.width} ${CANVAS_BOUNDS.height}" aria-hidden="true">
              <defs>
                <marker id="tb-arrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
                  <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="rgba(100, 165, 240, 0.72)"/>
                </marker>
                <marker id="tb-arrow-active" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#38bdf8"/>
                </marker>
                <marker id="tb-arrow-event" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
                  <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#fb923c"/>
                </marker>
              </defs>
              <g data-edges-group></g>
              <circle class="arch-flow-packet" data-flow-packet r="5.5" cx="-50" cy="-50" opacity="0"></circle>
            </svg>

            <!-- Interactive Production Nodes -->
            <div class="arch-nodes-layer" data-nodes-layer>
              ${ARCHITECTURE_NODES.map(node => `
                <button
                  type="button"
                  class="arch-node"
                  data-node-id="${node.id}"
                  aria-pressed="false"
                  style="left:${node.x}px;top:${node.y}px;width:${node.width}px;min-height:${node.height}px;"
                >
                  <span class="arch-node-icon" aria-hidden="true">${ICON_MARKUP[node.icon] || ''}</span>
                  <span class="arch-node-body">
                    <span class="arch-node-top">
                      <span class="arch-node-title">${node.label}</span>
                      <span class="arch-status-dot arch-status-dot--${node.statusTone}" title="${node.status}"></span>
                    </span>
                    <span class="arch-node-sub">${node.subtitle}</span>
                  </span>
                </button>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Component Inspector Panel -->
        <aside class="arch-inspector" data-inspector hidden aria-label="Selected component details">
          <div class="arch-inspector-header">
            <div>
              <span class="arch-inspector-layer" data-ins-layer></span>
              <h3 class="arch-inspector-title" data-ins-title></h3>
            </div>
            <button type="button" class="arch-close-btn" data-action="close-inspector" aria-label="Close component details">×</button>
          </div>
          <div class="arch-inspector-status-row">
            <span class="arch-status-badge" data-ins-status></span>
          </div>
          <div class="arch-inspector-section">
            <span class="arch-inspector-label">Technologies</span>
            <div class="arch-inspector-tags" data-ins-tech></div>
          </div>
          <div class="arch-inspector-section">
            <span class="arch-inspector-label">Responsibility</span>
            <p class="arch-inspector-text" data-ins-resp></p>
          </div>
          <div class="arch-inspector-section">
            <span class="arch-inspector-label">Deployment</span>
            <p class="arch-inspector-text" data-ins-deploy></p>
          </div>
          <div class="arch-inspector-section" data-ins-conn-wrap>
            <span class="arch-inspector-label">Connected Components</span>
            <div class="arch-inspector-conns" data-ins-conns></div>
          </div>
        </aside>
      </div>

      <!-- Separate Under Development Section (Disconnected from Production) -->
      <div class="arch-dev-section" data-dev-section>
        <div class="arch-dev-header">
          <div>
            <h3 class="arch-dev-title">Under Development</h3>
            <p class="arch-dev-subtitle">Planned &amp; in-progress modules not yet connected to the deployed production pipeline.</p>
          </div>
          <span class="arch-dev-badge">Not in Production</span>
        </div>
        <div class="arch-dev-grid">
          ${UNDER_DEVELOPMENT_ITEMS.map(item => `
            <button
              type="button"
              class="arch-dev-card"
              data-dev-id="${item.id}"
              aria-pressed="false"
            >
              <span class="arch-node-icon arch-node-icon--muted" aria-hidden="true">${ICON_MARKUP[item.icon] || ''}</span>
              <span class="arch-dev-card-body">
                <span class="arch-dev-card-top">
                  <span class="arch-dev-card-name">${item.label}</span>
                  <span class="arch-status-badge arch-status-badge--${item.statusTone}">${item.status}</span>
                </span>
                <span class="arch-dev-card-sub">${item.subtitle}</span>
              </span>
            </button>
          `).join('')}
        </div>
      </div>

      <p class="arch-summary">
        TaskBridge uses a containerized backend architecture deployed on AWS EC2, with Nginx handling HTTPS and reverse proxying, Kong managing API traffic, and independently structured backend services handling core marketplace functionality.
      </p>
    </div>
  `;

  const viewport = container.querySelector('[data-viewport]');
  const stage = container.querySelector('[data-stage]');
  const edgesGroup = container.querySelector('[data-edges-group]');
  const flowPacket = container.querySelector('[data-flow-packet]');
  const zoomReadout = container.querySelector('[data-zoom-readout]');
  const inspector = container.querySelector('[data-inspector]');
  const devSection = container.querySelector('[data-dev-section]');
  const flowBanner = container.querySelector('[data-flow-banner]');
  const flowTitle = container.querySelector('[data-flow-title]');
  const flowDetail = container.querySelector('[data-flow-detail]');
  const flowBtn = container.querySelector('[data-action="toggle-flow"]');
  const flowBtnLabel = container.querySelector('[data-flow-label]');
  const devBtn = container.querySelector('[data-action="toggle-dev"]');
  const devBtnLabel = container.querySelector('[data-dev-label]');

  // Render SVG edges and keep references to path elements for flow animation
  const edgePaths = new Map();
  const edgeElements = new Map();
  const SVG_NS = 'http://www.w3.org/2000/svg';

  ARCHITECTURE_EDGES.forEach(edge => {
    const srcNode = nodeMap.get(edge.source);
    const tgtNode = nodeMap.get(edge.target);
    if (!srcNode || !tgtNode) return;

    const srcRatio = portOffsets.get(`${edge.source}:${edge.sourceSide}:${edge.id}:source`) ?? 0.5;
    const tgtRatio = portOffsets.get(`${edge.target}:${edge.targetSide}:${edge.id}:target`) ?? 0.5;
    const p1 = getAnchor(srcNode, edge.sourceSide, srcRatio);
    const p2 = getAnchor(tgtNode, edge.targetSide, tgtRatio);
    const { d, midX, midY } = computeBezierPath(p1, edge.sourceSide, p2, edge.targetSide);

    const g = document.createElementNS(SVG_NS, 'g');
    g.setAttribute('class', `arch-edge arch-edge--${edge.kind}`);
    g.setAttribute('data-edge-id', edge.id);

    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    path.setAttribute('class', 'arch-edge-path');
    path.setAttribute('marker-end', edge.kind === 'event' ? 'url(#tb-arrow-event)' : 'url(#tb-arrow)');
    g.appendChild(path);

    if (edge.label) {
      const labelWidth = Math.max(46, edge.label.length * 6.5 + 14);
      const rect = document.createElementNS(SVG_NS, 'rect');
      rect.setAttribute('x', (midX - labelWidth / 2).toFixed(1));
      rect.setAttribute('y', (midY - 10).toFixed(1));
      rect.setAttribute('width', labelWidth.toFixed(1));
      rect.setAttribute('height', '20');
      rect.setAttribute('rx', '6');
      rect.setAttribute('class', 'arch-edge-label-bg');
      g.appendChild(rect);

      const text = document.createElementNS(SVG_NS, 'text');
      text.setAttribute('x', midX.toFixed(1));
      text.setAttribute('y', (midY + 3.5).toFixed(1));
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('class', 'arch-edge-label-text');
      text.textContent = edge.label;
      g.appendChild(text);
    }

    edgesGroup.appendChild(g);
    edgePaths.set(edge.id, path);
    edgeElements.set(edge.id, g);
  });

  const applyTransform = () => {
    stage.style.transform = `translate3d(${state.tx.toFixed(1)}px, ${state.ty.toFixed(1)}px, 0) scale(${state.scale.toFixed(3)})`;
    zoomReadout.textContent = `${Math.round(state.scale * 100)}%`;
  };

  const fitToScreen = () => {
    const rect = viewport.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const padX = 24;
    const padY = 20;
    const scaleX = (rect.width - padX * 2) / CANVAS_BOUNDS.width;
    const scaleY = (rect.height - padY * 2) / CANVAS_BOUNDS.height;
    state.scale = Math.max(state.minScale, Math.min(1.04, Math.min(scaleX, scaleY)));
    state.tx = (rect.width - CANVAS_BOUNDS.width * state.scale) / 2;
    state.ty = (rect.height - CANVAS_BOUNDS.height * state.scale) / 2;
    applyTransform();
  };

  const zoomBy = (factor) => {
    const rect = viewport.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const nextScale = Math.max(state.minScale, Math.min(state.maxScale, state.scale * factor));
    const ratio = nextScale / state.scale;
    state.tx = cx - (cx - state.tx) * ratio;
    state.ty = cy - (cy - state.ty) * ratio;
    state.scale = nextScale;
    applyTransform();
  };

  const updateSelectionVisuals = () => {
    const id = state.selectedId;
    const isProdNode = id && nodeMap.has(id);

    const connectedEdges = new Set();
    const connectedNodes = new Set();
    if (isProdNode) {
      connectedNodes.add(id);
      ARCHITECTURE_EDGES.forEach(e => {
        if (e.source === id || e.target === id) {
          connectedEdges.add(e.id);
          connectedNodes.add(e.source);
          connectedNodes.add(e.target);
        }
      });
    }

    container.querySelectorAll('[data-node-id]').forEach(btn => {
      const nid = btn.getAttribute('data-node-id');
      const isSelected = nid === id;
      const isNeighbor = isProdNode && connectedNodes.has(nid);
      btn.setAttribute('aria-pressed', String(isSelected));
      btn.classList.toggle('is-selected', isSelected);
      btn.classList.toggle('is-connected', isNeighbor && !isSelected);
      btn.classList.toggle('is-dimmed', Boolean(isProdNode && !isNeighbor));
    });

    container.querySelectorAll('[data-dev-id]').forEach(btn => {
      const did = btn.getAttribute('data-dev-id');
      const isSelected = did === id;
      btn.setAttribute('aria-pressed', String(isSelected));
      btn.classList.toggle('is-selected', isSelected);
    });

    edgeElements.forEach((g, eid) => {
      const isHighlighted = isProdNode && connectedEdges.has(eid);
      const isDimmed = Boolean(isProdNode && !isHighlighted);
      g.classList.toggle('is-highlighted', isHighlighted);
      g.classList.toggle('is-dimmed', isDimmed);
      const path = edgePaths.get(eid);
      if (path) {
        const edgeObj = ARCHITECTURE_EDGES.find(e => e.id === eid);
        if (isHighlighted) {
          path.setAttribute('marker-end', 'url(#tb-arrow-active)');
        } else {
          path.setAttribute('marker-end', edgeObj?.kind === 'event' ? 'url(#tb-arrow-event)' : 'url(#tb-arrow)');
        }
      }
    });

    // Update inspector panel
    const item = (id && (nodeMap.get(id) || devMap.get(id))) || null;
    if (!item) {
      inspector.hidden = true;
      return;
    }

    inspector.hidden = false;
    inspector.querySelector('[data-ins-layer]').textContent = item.layer;
    inspector.querySelector('[data-ins-title]').textContent = item.label;

    const statusEl = inspector.querySelector('[data-ins-status]');
    statusEl.textContent = item.status;
    statusEl.className = `arch-status-badge arch-status-badge--${item.statusTone}`;

    inspector.querySelector('[data-ins-tech]').innerHTML = item.tech
      .map(t => `<span class="arch-tech-pill">${t}</span>`)
      .join('');
    inspector.querySelector('[data-ins-resp]').textContent = item.responsibility;
    inspector.querySelector('[data-ins-deploy]').textContent = item.deployment;

    const connWrap = inspector.querySelector('[data-ins-conn-wrap]');
    const connsEl = inspector.querySelector('[data-ins-conns]');
    if (isProdNode) {
      const neighbors = ARCHITECTURE_EDGES.filter(e => e.source === id || e.target === id).map(e => {
        const isOut = e.source === id;
        const other = nodeMap.get(isOut ? e.target : e.source);
        return {
          id: other.id,
          label: `${isOut ? '→' : '←'} ${other.label}`,
          edgeLabel: e.label
        };
      });
      connWrap.hidden = neighbors.length === 0;
      connsEl.innerHTML = neighbors
        .map(n => `<button type="button" class="arch-conn-chip" data-jump-node="${n.id}">${n.label}</button>`)
        .join('');
    } else {
      connWrap.hidden = true;
      connsEl.innerHTML = '';
    }
  };

  // Animated Request Flow
  const stopFlow = () => {
    state.flowActive = false;
    cancelAnimationFrame(state.flowRaf);
    flowPacket.setAttribute('opacity', '0');
    flowBanner.hidden = true;
    flowBtn.setAttribute('aria-pressed', 'false');
    flowBtn.classList.remove('is-active');
    flowBtnLabel.textContent = 'Show Request Flow';
    edgeElements.forEach(g => g.classList.remove('is-flow-active'));
    container.querySelectorAll('[data-node-id]').forEach(btn => btn.classList.remove('is-flow-node'));
  };

  const stepFlow = (timestamp) => {
    if (!state.flowActive) return;
    if (!state.flowLastTime) state.flowLastTime = timestamp;
    const dt = Math.min(64, timestamp - state.flowLastTime);
    state.flowLastTime = timestamp;

    const stepDurationMs = 1550;
    state.flowProgress += dt / stepDurationMs;
    if (state.flowProgress >= 1) {
      state.flowProgress = 0;
      state.flowStepIndex = (state.flowStepIndex + 1) % REQUEST_FLOW_STEPS.length;
    }

    const step = REQUEST_FLOW_STEPS[state.flowStepIndex];
    const path = edgePaths.get(step.edgeId);
    const edgeObj = ARCHITECTURE_EDGES.find(e => e.id === step.edgeId);

    flowTitle.textContent = step.title;
    flowDetail.textContent = step.detail;

    edgeElements.forEach((g, eid) => {
      g.classList.toggle('is-flow-active', eid === step.edgeId);
    });
    container.querySelectorAll('[data-node-id]').forEach(btn => {
      const nid = btn.getAttribute('data-node-id');
      btn.classList.toggle('is-flow-node', Boolean(edgeObj && (nid === edgeObj.source || nid === edgeObj.target)));
    });

    if (path) {
      const total = path.getTotalLength();
      const pt = path.getPointAtLength(total * state.flowProgress);
      flowPacket.setAttribute('cx', pt.x.toFixed(1));
      flowPacket.setAttribute('cy', pt.y.toFixed(1));
      flowPacket.setAttribute('opacity', '1');
    }

    state.flowRaf = requestAnimationFrame(stepFlow);
  };

  const startFlow = () => {
    state.selectedId = null;
    updateSelectionVisuals();
    state.flowActive = true;
    state.flowStepIndex = 0;
    state.flowProgress = 0;
    state.flowLastTime = 0;
    flowBanner.hidden = false;
    flowBtn.setAttribute('aria-pressed', 'true');
    flowBtn.classList.add('is-active');
    flowBtnLabel.textContent = 'Stop Request Flow';
    state.flowRaf = requestAnimationFrame(stepFlow);
  };

  // Event wiring
  const onContainerClick = (e) => {
    const actionBtn = e.target.closest('[data-action]');
    if (actionBtn) {
      const action = actionBtn.getAttribute('data-action');
      if (action === 'zoom-in') zoomBy(1.15);
      else if (action === 'zoom-out') zoomBy(0.87);
      else if (action === 'fit') fitToScreen();
      else if (action === 'reset') {
        stopFlow();
        state.selectedId = null;
        updateSelectionVisuals();
        fitToScreen();
      } else if (action === 'toggle-flow') {
        if (state.flowActive) stopFlow();
        else startFlow();
      } else if (action === 'toggle-dev') {
        state.showDev = !state.showDev;
        devSection.hidden = !state.showDev;
        devBtn.setAttribute('aria-pressed', String(state.showDev));
        devBtnLabel.textContent = state.showDev ? 'Hide Under Development' : 'Show Under Development';
      } else if (action === 'close-inspector') {
        state.selectedId = null;
        updateSelectionVisuals();
      }
      return;
    }

    const jumpBtn = e.target.closest('[data-jump-node]');
    if (jumpBtn) {
      if (state.flowActive) stopFlow();
      state.selectedId = jumpBtn.getAttribute('data-jump-node');
      updateSelectionVisuals();
      return;
    }

    const nodeBtn = e.target.closest('[data-node-id]');
    if (nodeBtn) {
      if (state.flowActive) stopFlow();
      const clickedId = nodeBtn.getAttribute('data-node-id');
      state.selectedId = state.selectedId === clickedId ? null : clickedId;
      updateSelectionVisuals();
      return;
    }

    const devBtnCard = e.target.closest('[data-dev-id]');
    if (devBtnCard) {
      if (state.flowActive) stopFlow();
      const clickedId = devBtnCard.getAttribute('data-dev-id');
      state.selectedId = state.selectedId === clickedId ? null : clickedId;
      updateSelectionVisuals();
      return;
    }

    // Clicked empty canvas area → clear selection
    if (e.target.closest('[data-viewport]') && !e.target.closest('[data-inspector]')) {
      if (state.selectedId) {
        state.selectedId = null;
        updateSelectionVisuals();
      }
    }
  };

  // Drag-to-pan on viewport background
  const onPointerDown = (e) => {
    if (e.target.closest('button')) return;
    state.isPanning = true;
    state.panStartX = e.clientX;
    state.panStartY = e.clientY;
    state.panOriginX = state.tx;
    state.panOriginY = state.ty;
    viewport.classList.add('is-panning');
    viewport.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    if (!state.isPanning) return;
    state.tx = state.panOriginX + (e.clientX - state.panStartX);
    state.ty = state.panOriginY + (e.clientY - state.panStartY);
    applyTransform();
  };

  const onPointerUp = () => {
    if (!state.isPanning) return;
    state.isPanning = false;
    viewport.classList.remove('is-panning');
  };

  // Ctrl/Cmd + Wheel zoom (preserves normal page scroll otherwise)
  const onWheel = (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    zoomBy(e.deltaY < 0 ? 1.1 : 0.91);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && state.selectedId) {
      state.selectedId = null;
      updateSelectionVisuals();
    }
  };

  container.addEventListener('click', onContainerClick);
  viewport.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerup', onPointerUp, { passive: true });
  viewport.addEventListener('wheel', onWheel, { passive: false });
  document.addEventListener('keydown', onKeyDown);

  const resizeObserver = typeof ResizeObserver !== 'undefined'
    ? new ResizeObserver(() => fitToScreen())
    : null;
  resizeObserver?.observe(viewport);

  requestAnimationFrame(() => fitToScreen());

  return () => {
    stopFlow();
    resizeObserver?.disconnect();
    container.removeEventListener('click', onContainerClick);
    viewport.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    viewport.removeEventListener('wheel', onWheel);
    document.removeEventListener('keydown', onKeyDown);
  };
}
