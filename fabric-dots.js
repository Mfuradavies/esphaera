const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');

let width, height;
let points = [];
const gridSize = 24; 
const repulsionRadius = 180;
const maxDisplacement = 60;

// Elements we want the dots to wrap around/avoid
const contentSelectors = ['.mock-ui', '.bento-card', '.hero h1', '.pill-badge', '.nav'];
let contentRects = [];

function resize() {
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width;
  canvas.height = height;
  initPoints();
}

function initPoints() {
  points = [];
  const padding = maxDisplacement + repulsionRadius;
  for (let x = -padding; x < width + padding; x += gridSize) {
    for (let y = -padding; y < height + padding; y += gridSize) {
      points.push({
        baseX: x,
        baseY: y,
        phase: Math.random() * Math.PI * 2, // Random phase for independent drift
      });
    }
  }
}

function updateRects() {
  contentRects = [];
  contentSelectors.forEach(selector => {
    const els = document.querySelectorAll(selector);
    els.forEach(el => {
      const rect = el.getBoundingClientRect();
      contentRects.push({
        x: rect.left,
        y: rect.top,
        w: rect.width,
        h: rect.height,
        cx: rect.left + rect.width / 2,
        cy: rect.top + rect.height / 2
      });
    });
  });
}

window.addEventListener('resize', () => { resize(); updateRects(); });
window.addEventListener('scroll', () => { updateRects(); }, { passive: true });

// Setup
resize();
updateRects();
setTimeout(updateRects, 500); // Wait for fonts/layout to settle

function draw() {
  ctx.clearRect(0, 0, width, height);
  const time = performance.now() / 1000;
  
  // Soft glow configuration
  ctx.shadowBlur = 6;
  ctx.shadowColor = 'rgba(0,0,0,0.2)';
  ctx.fillStyle = '#000000';
  
  for (let i = 0; i < points.length; i++) {
    let p = points[i];
    
    // Very tiny random movements to feel alive (sine wave drift)
    let driftX = Math.sin(time + p.phase) * 2;
    let driftY = Math.cos(time * 0.8 + p.phase) * 2;
    
    let currentX = p.baseX + driftX;
    let currentY = p.baseY + driftY;
    
    let totalDx = 0;
    let totalDy = 0;
    let activeDisplacement = 0;
    
    // Repulsion from content cards
    for (let j = 0; j < contentRects.length; j++) {
      let rect = contentRects[j];
      
      // Find the closest point on the rectangle's boundary to the dot
      let closestX = Math.max(rect.x, Math.min(currentX, rect.x + rect.w));
      let closestY = Math.max(rect.y, Math.min(currentY, rect.y + rect.h));
      
      let vx = currentX - closestX;
      let vy = currentY - closestY;
      let dist = Math.sqrt(vx*vx + vy*vy);
      
      // If dot is inside the rect, push it strictly outward
      if (dist === 0) {
        vx = currentX - rect.cx;
        vy = currentY - rect.cy;
        dist = Math.sqrt(vx*vx + vy*vy);
        if (dist === 0) { vx = 1; dist = 1; } // Prevent div by 0
        let pushForce = maxDisplacement;
        totalDx += (vx / dist) * pushForce;
        totalDy += (vy / dist) * pushForce;
        activeDisplacement += pushForce;
      } else if (dist < repulsionRadius) {
        // Smooth exponential falloff for the fabric stretching effect
        let force = (repulsionRadius - dist) / repulsionRadius;
        force = force * force; // Quadratic easing
        
        totalDx += (vx / dist) * maxDisplacement * force;
        totalDy += (vy / dist) * maxDisplacement * force;
        activeDisplacement += maxDisplacement * force;
      }
    }
    
    // (mouse repulsion removed — dots only react to content elements now)
    
    let finalX = currentX + totalDx;
    let finalY = currentY + totalDy;
    
    // Draw only if on screen
    if (finalX > -10 && finalX < width + 10 && finalY > -10 && finalY < height + 10) {
      ctx.beginPath();
      
      // Dots get slightly smaller and lighter when stretched (pushed away)
      let stretchRatio = Math.min(activeDisplacement / maxDisplacement, 1);
      let radius = 1.2 - (stretchRatio * 0.4); 
      let opacity = Math.max(0.1, 1 - (stretchRatio * 0.5));
      
      ctx.globalAlpha = opacity;
      ctx.arc(finalX, finalY, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  
  ctx.globalAlpha = 1;
  requestAnimationFrame(draw);
}

// Start loop
draw();