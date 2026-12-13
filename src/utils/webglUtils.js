import * as THREE from 'three';

let cachedCapabilities = null;

/**
 * Probes WebGL availability, detects software rasterizers (SwiftShader/llvmpipe),
 * checks device pixel ratio / mobile status, and reads reduced-motion preference.
 */
export function detectWebGLCapabilities() {
  if (typeof window === 'undefined') {
    return {
      hasWebGL: false,
      isSoftwareGl: true,
      prefersReducedMotion: false,
      isMobileDevice: false,
      dpr: 1,
    };
  }

  const prefersReducedMotion =
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const isMobileDevice = window.innerWidth < 768 || /Mobi|Android/i.test(navigator.userAgent);

  if (cachedCapabilities) {
    return {
      ...cachedCapabilities,
      prefersReducedMotion,
      isMobileDevice,
    };
  }

  let hasWebGL = false;
  let isSoftwareGl = false;

  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { powerPreference: 'high-performance' }) ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');

    if (gl) {
      hasWebGL = true;
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      const renderer = debugInfo
        ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '')
        : '';
      isSoftwareGl = /SwiftShader|llvmpipe|Software|Microsoft Basic Render/i.test(
        renderer,
      );
      const loseCtx = gl.getExtension('WEBGL_lose_context');
      if (loseCtx) loseCtx.loseContext();
    }
  } catch {
    hasWebGL = false;
    isSoftwareGl = true;
  }

  const dpr = isSoftwareGl || isMobileDevice ? 1 : Math.min(window.devicePixelRatio || 1, 2);

  cachedCapabilities = {
    hasWebGL,
    isSoftwareGl,
    dpr,
  };

  return {
    ...cachedCapabilities,
    prefersReducedMotion,
    isMobileDevice,
  };
}

/**
 * Generates a lightweight studio reflection cubemap texture procedurally using PMREMGenerator.
 * Avoids any external HDR/EXR network dependencies.
 */
export function createProceduralStudioEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#eae3d3');

  const keyCard = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 6),
    new THREE.MeshBasicMaterial({ color: '#fff8ec', side: THREE.DoubleSide }),
  );
  keyCard.position.set(4, 5, 4);
  keyCard.lookAt(0, 0, 0);
  envScene.add(keyCard);

  const coolCard = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 6),
    new THREE.MeshBasicMaterial({ color: '#d7ece9', side: THREE.DoubleSide }),
  );
  coolCard.position.set(-5, 3, -3);
  coolCard.lookAt(0, 0, 0);
  envScene.add(coolCard);

  const warmAccent = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 4),
    new THREE.MeshBasicMaterial({ color: '#f5d29c', side: THREE.DoubleSide }),
  );
  warmAccent.position.set(0, -4, 3);
  warmAccent.lookAt(0, 0, 0);
  envScene.add(warmAccent);

  const renderTarget = pmrem.fromScene(envScene, 0.04);

  // Clean up helper geometries/materials immediately
  keyCard.geometry.dispose();
  keyCard.material.dispose();
  coolCard.geometry.dispose();
  coolCard.material.dispose();
  warmAccent.geometry.dispose();
  warmAccent.material.dispose();
  pmrem.dispose();

  return renderTarget;
}

/**
 * Draws a crisp procedural canvas texture with educational symbols/grid lines for 3D book pages.
 */
export function createBookPageTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#fbf8f1';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle horizontal notebook rules
  ctx.strokeStyle = 'rgba(47, 111, 104, 0.16)';
  ctx.lineWidth = 1;
  for (let y = 32; y < 236; y += 18) {
    ctx.beginPath();
    ctx.moveTo(22, y);
    ctx.lineTo(234, y);
    ctx.stroke();
  }

  // Margin rule
  ctx.strokeStyle = 'rgba(217, 119, 6, 0.28)';
  ctx.beginPath();
  ctx.moveTo(42, 18);
  ctx.lineTo(42, 240);
  ctx.stroke();

  // Diagram sketch on page
  ctx.strokeStyle = '#16263b';
  ctx.lineWidth = 2;
  ctx.strokeRect(58, 52, 134, 62);
  ctx.beginPath();
  ctx.arc(105, 83, 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(140, 98);
  ctx.lineTo(176, 66);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
