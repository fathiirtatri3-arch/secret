import React, { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  Sparkles,
  Outlines,
  ContactShadows,
  RoundedBox,
} from '@react-three/drei';
import * as THREE from 'three';

/**
 * Fungsi ketinggian medan bukit 3D (x, z) -> y
 * Membentuk lembah hangat di tengah-kiri, punggung bukit di kiri & kanan,
 * serta padang rumput datar-melandai di depan (z > -1.5) tempat kain piknik terbentang.
 */
function getTerrainHeight(x: number, z: number): number {
  if (z >= -1.2) {
    return -0.28;
  }
  const distBack = Math.min(1, (-1.2 - z) / 9.5);
  const smoothBack = distBack * distBack * (3 - 2 * distBack);

  // Lembah rendah di tengah (x ~ -0.6), punggung bukit naik alami di kiri & kanan
  const valleyDip = Math.exp(-Math.pow((x + 0.6) / 4.2, 2)) * -0.95;
  const leftHill = Math.exp(-Math.pow((x + 6.4) / 4.6, 2)) * 1.45;
  const rightHill = Math.exp(-Math.pow((x - 6.8) / 5.2, 2)) * 1.65;
  const midRidge = Math.sin(x * 0.28 + 0.4) * 0.35 + Math.cos(z * 0.32) * 0.22;

  return -0.28 + smoothBack * (1.25 + valleyDip + leftHill + rightHill + midRidge);
}

/**
 * Tekstur langit senja golden hour hangat (lavender lembut atas -> rose peach -> pendar keemasan cakrawala).
 */
function createSunsetSkyTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, '#b99ac4');
    grad.addColorStop(0.24, '#dca4b4');
    grad.addColorStop(0.5, '#f6b98d');
    grad.addColorStop(0.76, '#fdd79a');
    grad.addColorStop(1.0, '#fff2c2');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Pendar cahaya matahari golden hour luas & hangat di balik lembah tengah
    const sunGrad = ctx.createRadialGradient(236, 404, 18, 236, 404, 275);
    sunGrad.addColorStop(0, 'rgba(255, 253, 232, 0.96)');
    sunGrad.addColorStop(0.22, 'rgba(255, 238, 178, 0.78)');
    sunGrad.addColorStop(0.52, 'rgba(253, 206, 138, 0.42)');
    sunGrad.addColorStop(0.82, 'rgba(249, 188, 128, 0.14)');
    sunGrad.addColorStop(1, 'rgba(249, 188, 128, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, 512, 512);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Tekstur sapuan kontur rumput melengkung halus & gradasi cahaya golden hour
 * (#bfd39d di punggung bukit tersinari matahari -> #7c9566 di cekungan bayangan).
 */
function createPainterlyTerrainTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Gradasi dasar cat air lembut
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0.0, '#bfd39d');
    grad.addColorStop(0.35, '#a4bc85');
    grad.addColorStop(0.7, '#8da872');
    grad.addColorStop(1.0, '#7c9566');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Gumpalan cahaya & bayangan cat air organik (bukan garis lurus berulang)
    const blobs = [
      { x: 110, y: 120, r: 160, color: 'rgba(226, 236, 172, 0.38)' },
      { x: 370, y: 190, r: 170, color: 'rgba(116, 142, 94, 0.24)' },
      { x: 240, y: 360, r: 170, color: 'rgba(214, 226, 162, 0.32)' },
      { x: 430, y: 420, r: 145, color: 'rgba(108, 134, 88, 0.24)' },
      { x: 80, y: 410, r: 135, color: 'rgba(230, 238, 178, 0.28)' },
    ];
    blobs.forEach((b) => {
      const rg = ctx.createRadialGradient(b.x, b.y, 12, b.x, b.y, b.r);
      rg.addColorStop(0, b.color);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, 512, 512);
    });

    // Sapuan kontur rumput melengkung halus (lapisan mid-tone & highlight golden-hour)
    ctx.lineCap = 'round';
    for (let i = 0; i < 680; i++) {
      const x = (i * 53.7 + (i % 7) * 11) % 512;
      const y = (i * 97.3 + (i % 5) * 17) % 512;
      const len = 8 + (i % 10);
      const curve = (i % 2 === 0 ? 1 : -1) * (3 + (i % 5));
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + curve * 0.55, y - len * 0.55, x + curve, y - len);
      if (i % 4 === 0) {
        ctx.strokeStyle = 'rgba(238, 245, 198, 0.3)';
        ctx.lineWidth = 1.3;
      } else if (i % 4 === 1) {
        ctx.strokeStyle = 'rgba(186, 208, 146, 0.32)';
        ctx.lineWidth = 1.5;
      } else {
        ctx.strokeStyle = 'rgba(104, 129, 83, 0.2)';
        ctx.lineWidth = 1.3;
      }
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.2, 2.4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 1.1 Tekstur Sprite Rumpun Rumput Liar Melengkung Lembut (512x512, tanpa outline hitam,
 *     helai tipis sewarna bukit #8fa876-#a8bf8c dengan alpha fade halus di bagian pangkal).
 */
function createGrassClumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, 512, 512);
    const blades = [
      { bx: 222, tx: 108, ty: 245, cx: 162, cy: 355, w: 9, c1: '#8ca573', c2: '#a8bf8c' },
      { bx: 234, tx: 148, ty: 158, cx: 186, cy: 302, w: 10, c1: '#88a16f', c2: '#afc693' },
      { bx: 246, tx: 196, ty: 108, cx: 218, cy: 268, w: 11, c1: '#8fa876', c2: '#b6cc99' },
      { bx: 256, tx: 254, ty: 92, cx: 250, cy: 255, w: 11, c1: '#8aa371', c2: '#adc490' },
      { bx: 266, tx: 318, ty: 115, cx: 294, cy: 270, w: 10, c1: '#8fa876', c2: '#b8ce9b' },
      { bx: 278, tx: 368, ty: 170, cx: 328, cy: 308, w: 10, c1: '#88a16f', c2: '#a8bf8c' },
      { bx: 290, tx: 408, ty: 252, cx: 354, cy: 360, w: 9, c1: '#8ea775', c2: '#aac18e' },
      { bx: 240, tx: 174, ty: 235, cx: 204, cy: 358, w: 8, c1: '#95ae7c', c2: '#bdd2a0' },
      { bx: 272, tx: 342, ty: 240, cx: 310, cy: 362, w: 8, c1: '#93ac7a', c2: '#bad09d' },
    ];

    blades.forEach((b) => {
      const grad = ctx.createLinearGradient(b.bx, 506, b.tx, b.ty);
      grad.addColorStop(0, b.c1);
      grad.addColorStop(1, b.c2);

      ctx.beginPath();
      ctx.moveTo(b.bx - b.w * 0.5, 508);
      ctx.quadraticCurveTo(b.cx - b.w * 0.22, b.cy, b.tx, b.ty);
      ctx.quadraticCurveTo(b.cx + b.w * 0.28, b.cy + 8, b.bx + b.w * 0.5, 508);
      ctx.closePath();

      ctx.fillStyle = grad;
      ctx.fill();
    });

    // Vertical alpha fade lembut di pangkal (opacity 0 di dasar -> 0.9 di tengah-atas)
    ctx.globalCompositeOperation = 'destination-in';
    const fadeMask = ctx.createLinearGradient(0, 512, 0, 260);
    fadeMask.addColorStop(0.0, 'rgba(255, 255, 255, 0.0)');
    fadeMask.addColorStop(0.28, 'rgba(255, 255, 255, 0.42)');
    fadeMask.addColorStop(0.65, 'rgba(255, 255, 255, 0.88)');
    fadeMask.addColorStop(1.0, 'rgba(255, 255, 255, 0.92)');
    ctx.fillStyle = fadeMask;
    ctx.fillRect(0, 0, 512, 512);
    ctx.globalCompositeOperation = 'source-over';
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 1.2 Tekstur Sprite Rumpun Bunga Aster Ungu-Lavender & Kuning (512x512).
 */
function createWildflowerClusterTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, 512, 512);

    // Tangkai & daun hijau melengkung
    const stems = [
      { bx: 256, tx: 132, ty: 196, cx: 196, cy: 345 },
      { bx: 256, tx: 224, ty: 112, cx: 235, cy: 290 },
      { bx: 256, tx: 334, ty: 148, cx: 296, cy: 310 },
      { bx: 256, tx: 392, ty: 248, cx: 332, cy: 375 },
    ];

    stems.forEach((s, idx) => {
      ctx.beginPath();
      ctx.moveTo(s.bx, 504);
      ctx.quadraticCurveTo(s.cx, s.cy, s.tx, s.ty);
      ctx.strokeStyle = '#4b5842';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.strokeStyle = '#7c9a65';
      ctx.lineWidth = 6;
      ctx.stroke();

      // Daun menjuntai di tengah tangkai
      const lx = (s.bx + s.cx) * 0.52;
      const ly = (504 + s.cy) * 0.52;
      const dir = idx % 2 === 0 ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.quadraticCurveTo(lx + dir * 48, ly - 24, lx + dir * 74, ly + 8);
      ctx.quadraticCurveTo(lx + dir * 36, ly + 22, lx, ly);
      ctx.fillStyle = '#89a870';
      ctx.fill();
      ctx.strokeStyle = '#4b5842';
      ctx.lineWidth = 3;
      ctx.stroke();
    });

    // Kuntum bunga aster penuh (kelopak melingkar + putik emas + garis tinta tipis)
    const drawAster = (
      cx: number,
      cy: number,
      petalLen: number,
      petalColor: string,
      petalHighlight: string
    ) => {
      const petals = 10;
      for (let i = 0; i < petals; i++) {
        const angle = (i / petals) * Math.PI * 2;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.ellipse(petalLen * 0.65, 0, petalLen * 0.55, petalLen * 0.24, 0, 0, Math.PI * 2);
        const pg = ctx.createLinearGradient(0, 0, petalLen * 1.2, 0);
        pg.addColorStop(0, petalColor);
        pg.addColorStop(1, petalHighlight);
        ctx.fillStyle = pg;
        ctx.fill();
        ctx.strokeStyle = '#5a4958';
        ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.restore();
      }
      // Putik kuning keemasan di pusat
      ctx.beginPath();
      ctx.arc(cx, cy, petalLen * 0.34, 0, Math.PI * 2);
      ctx.fillStyle = '#f6cf65';
      ctx.fill();
      ctx.strokeStyle = '#6e5232';
      ctx.lineWidth = 2.8;
      ctx.stroke();
    };

    drawAster(132, 196, 48, '#c59fd9', '#e5cff2');
    drawAster(224, 112, 54, '#fff8ea', '#ffffff');
    drawAster(334, 148, 50, '#be95d4', '#dec4ed');
    drawAster(392, 248, 42, '#f9e5b4', '#fff8e2');
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 1.3 Tekstur Sprite Bunga Lavender Bertingkat (512x512, kuncup meruncing ke atas).
 */
function createLavenderSprigTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, 512, 512);

    const sprigs = [
      { bx: 256, tx: 170, ty: 110, cx: 215, cy: 310, scale: 0.9 },
      { bx: 256, tx: 258, ty: 56, cx: 254, cy: 280, scale: 1.05 },
      { bx: 256, tx: 344, ty: 122, cx: 298, cy: 315, scale: 0.88 },
    ];

    sprigs.forEach((sp) => {
      // Batang ramping
      ctx.beginPath();
      ctx.moveTo(sp.bx, 504);
      ctx.quadraticCurveTo(sp.cx, sp.cy, sp.tx, sp.ty);
      ctx.strokeStyle = '#4b5842';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.strokeStyle = '#7b9967';
      ctx.lineWidth = 4.5;
      ctx.stroke();

      // Susunan kuncup bunga lavender bertingkat-tingkat meruncing ke atas
      const tiers = 7;
      for (let i = 0; i < tiers; i++) {
        const frac = 0.36 + (i / (tiers - 1)) * 0.62;
        const inv = 1 - frac;
        const px = inv * inv * sp.bx + 2 * inv * frac * sp.cx + frac * frac * sp.tx;
        const py = inv * inv * 504 + 2 * inv * frac * sp.cy + frac * frac * sp.ty;
        const r = (24 - i * 2.2) * sp.scale;

        for (const side of [-1, 0, 1]) {
          if (i === tiers - 1 && side !== 0) continue;
          ctx.beginPath();
          ctx.ellipse(
            px + side * r * 0.72,
            py - (side === 0 ? r * 0.3 : 0),
            r * 0.48,
            r * 0.78,
            side * 0.35,
            0,
            Math.PI * 2
          );
          ctx.fillStyle =
            i % 2 === 0 ? '#be97d6' : side === 0 ? '#d8bcf0' : '#ad82c9';
          ctx.fill();
          ctx.strokeStyle = '#5a4569';
          ctx.lineWidth = 2.2;
          ctx.stroke();
        }
      }
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 1.4 Tekstur Sprite Dandelion Berbulu Halus (512x512, puluhan jarum serabut putih-krem).
 */
function createDandelionTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, 512, 512);

    // Daun bergerigi kecil di pangkal
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(256, 502);
      ctx.quadraticCurveTo(256 + dir * 56, 456, 256 + dir * 102, 428);
      ctx.quadraticCurveTo(256 + dir * 68, 478, 256, 504);
      ctx.fillStyle = '#7e9c68';
      ctx.fill();
      ctx.strokeStyle = '#4b5842';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Batang melengkung tipis
    ctx.beginPath();
    ctx.moveTo(256, 504);
    ctx.quadraticCurveTo(240, 340, 260, 174);
    ctx.strokeStyle = '#4b5842';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.strokeStyle = '#89a870';
    ctx.lineWidth = 5;
    ctx.stroke();

    const cx = 260;
    const cy = 166;

    // Pendaran lembut transparan di belakang serabut dandelion
    const glow = ctx.createRadialGradient(cx, cy, 18, cx, cy, 128);
    glow.addColorStop(0, 'rgba(255, 252, 238, 0.55)');
    glow.addColorStop(0.65, 'rgba(255, 248, 224, 0.25)');
    glow.addColorStop(1, 'rgba(255, 248, 224, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 128, 0, Math.PI * 2);
    ctx.fill();

    // 44 jarum serabut halus memancar dari inti (bukan bola putih solid!)
    const rays = 44;
    for (let i = 0; i < rays; i++) {
      const angle = (i / rays) * Math.PI * 2;
      const len = 84 + (i % 3) * 14;
      const ex = cx + Math.cos(angle) * len;
      const ey = cy + Math.sin(angle) * len;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(ex, ey);
      ctx.strokeStyle = 'rgba(255, 252, 240, 0.92)';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Ujung bulu kecil bercabang (pappus) di tiap serabut
      const perp = angle + Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(ex - Math.cos(perp) * 8, ey - Math.sin(perp) * 8);
      ctx.lineTo(ex + Math.cos(angle) * 7, ey + Math.sin(angle) * 7);
      ctx.lineTo(ex + Math.cos(perp) * 8, ey + Math.sin(perp) * 8);
      ctx.strokeStyle = '#fffdf7';
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }

    // Inti kelopak kecil di pusat dandelion
    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    ctx.fillStyle = '#c4a86e';
    ctx.fill();
    ctx.strokeStyle = '#5c4b3a';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Tekstur kain piknik kotak-kotak pastel hangat (krem gading & peach lembut).
 */
function createPicnicPlaidTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#fdf7ec';
    ctx.fillRect(0, 0, 512, 512);

    const step = 64;
    ctx.fillStyle = 'rgba(229, 165, 134, 0.32)';
    for (let y = 0; y < 512; y += step * 2) {
      ctx.fillRect(0, y, 512, step);
    }
    for (let x = 0; x < 512; x += step * 2) {
      ctx.fillRect(x, 0, step, 512);
    }

    ctx.strokeStyle = 'rgba(196, 128, 98, 0.24)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 512; i += step) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.5, 2.2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Tekstur anyaman rotan hangat prosedural untuk keranjang piknik 3D.
 */
function createWickerTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#d7aa78';
    ctx.fillRect(0, 0, 256, 256);

    for (let y = 0; y < 256; y += 16) {
      for (let x = 0; x < 256; x += 32) {
        const offset = (y / 16) % 2 === 0 ? 0 : 16;
        ctx.fillStyle = '#c5925d';
        ctx.fillRect((x + offset) % 256, y + 1, 24, 12);
        ctx.strokeStyle = 'rgba(110, 74, 42, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect((x + offset) % 256, y + 1, 24, 12);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.2, 1.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Pre-compile seluruh shader & material saat mount pertama agar animasi 60fps mulus tanpa stutter.
 */
const ScenePrewarmer: React.FC = () => {
  const { gl, scene, camera } = useThree();

  useEffect(() => {
    gl.compile(scene, camera);
  }, [gl, scene, camera]);

  return null;
};

/**
 * Kamera Parallax 3D halus mengikuti kursor mouse.
 */
const PicnicCameraRig: React.FC<{
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
}> = ({ mouseRef }) => {
  const { camera } = useThree();

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const factor = 1 - Math.exp(-2.8 * dt);
    const targetX = mouseRef.current.x * 0.44;
    const targetY = 1.8 + mouseRef.current.y * 0.18;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, factor);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, factor);
    camera.lookAt(0, 1.0, -4.5);
  });

  return null;
};

/**
 * 2.1 POHON PINUS 3D BERLAPIS (batang silinder + 3 tingkat kerucut + Outlines sketsa)
 */
const PineTree3D: React.FC<{
  x: number;
  z: number;
  scale?: number;
}> = ({ x, z, scale = 1 }) => {
  const y = getTerrainHeight(x, z);
  return (
    <group position={[x, y - 0.04, z]} scale={scale}>
      <mesh position={[0, 0.18, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.08, 0.38, 7]} />
        <meshStandardMaterial color="#6e5342" roughness={0.9} />
        <Outlines thickness={1.1} color="#5c4b43" />
      </mesh>
      <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
        <coneGeometry args={[0.38, 0.52, 7]} />
        <meshStandardMaterial color="#6a8855" roughness={0.86} />
        <Outlines thickness={1.2} color="#5c4b43" />
      </mesh>
      <mesh position={[0, 0.84, 0]} castShadow receiveShadow>
        <coneGeometry args={[0.3, 0.46, 7]} />
        <meshStandardMaterial color="#75945e" roughness={0.85} />
        <Outlines thickness={1.2} color="#5c4b43" />
      </mesh>
      <mesh position={[0, 1.12, 0]} castShadow receiveShadow>
        <coneGeometry args={[0.21, 0.38, 7]} />
        <meshStandardMaterial color="#83a36a" roughness={0.84} />
        <Outlines thickness={1.2} color="#5c4b43" />
      </mesh>
    </group>
  );
};

/**
 * 2.2 POHON DAUN RINDANG 3D DI SISI KANAN BUKIT (batang bercabang + tajuk bulat berlapis keemasan)
 */
const LeafyTree3D: React.FC<{
  x: number;
  z: number;
  scale?: number;
}> = ({ x, z, scale = 1 }) => {
  const y = getTerrainHeight(x, z);
  return (
    <group position={[x, y - 0.05, z]} scale={scale}>
      {/* Batang utama & cabang */}
      <mesh position={[0, 0.52, 0]} castShadow>
        <cylinderGeometry args={[0.085, 0.14, 1.05, 8]} />
        <meshStandardMaterial color="#755844" roughness={0.9} />
        <Outlines thickness={1.2} color="#5c4b43" />
      </mesh>
      <mesh position={[-0.18, 0.82, 0.04]} rotation={[0, 0, 0.45]} castShadow>
        <cylinderGeometry args={[0.045, 0.065, 0.48, 6]} />
        <meshStandardMaterial color="#755844" roughness={0.9} />
      </mesh>
      <mesh position={[0.18, 0.88, -0.04]} rotation={[0, 0, -0.42]} castShadow>
        <cylinderGeometry args={[0.045, 0.065, 0.48, 6]} />
        <meshStandardMaterial color="#755844" roughness={0.9} />
      </mesh>

      {/* Gugusan tajuk bulat-berlapis lebih halus terkena cahaya senja */}
      <mesh position={[0, 1.25, 0]} scale={[1.25, 0.72, 1.1]}>
        <icosahedronGeometry args={[0.56, 2]} />
        <meshStandardMaterial color="#7c9862" roughness={0.85} />
        <Outlines thickness={1.15} color="#5c4b43" />
      </mesh>
      <mesh position={[-0.36, 1.12, 0.14]} scale={[1.05, 0.65, 0.95]}>
        <icosahedronGeometry args={[0.42, 2]} />
        <meshStandardMaterial color="#8ca96e" roughness={0.84} />
        <Outlines thickness={1.15} color="#5c4b43" />
      </mesh>
      <mesh position={[0.38, 1.2, -0.08]} scale={[1.05, 0.68, 0.95]}>
        <icosahedronGeometry args={[0.44, 2]} />
        <meshStandardMaterial color="#96b274" roughness={0.82} />
        <Outlines thickness={1.15} color="#5c4b43" />
      </mesh>
      <mesh position={[0.04, 1.66, 0.02]} scale={[1.1, 0.62, 1.0]}>
        <icosahedronGeometry args={[0.44, 2]} />
        <meshStandardMaterial color="#a9c180" roughness={0.8} />
        <Outlines thickness={1.15} color="#5c4b43" />
      </mesh>
    </group>
  );
};

/**
 * 2.3 RUMAH PONDOK KECIL 3D DI LEMBAH TENGAH (dinding krem + atap pelana terakota + jendela bercahaya kuning)
 */
const ValleyCottage3D: React.FC<{
  x: number;
  z: number;
  scale?: number;
  rotY?: number;
}> = ({ x, z, scale = 1, rotY = 0 }) => {
  const y = getTerrainHeight(x, z);
  return (
    <group position={[x, y - 0.03, z]} scale={scale} rotation={[0, rotY, 0]}>
      {/* Dinding krem hangat */}
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.68, 0.5, 0.54]} />
        <meshStandardMaterial color="#f5e7d2" roughness={0.88} />
        <Outlines thickness={1.1} color="#5c4b43" />
      </mesh>
      {/* Atap pelana miring terakota lembut */}
      <mesh position={[0, 0.64, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[0.58, 0.42, 4]} />
        <meshStandardMaterial color="#c47862" roughness={0.84} />
        <Outlines thickness={1.1} color="#5c4b43" />
      </mesh>
      {/* Cerobong asap kecil */}
      <mesh position={[0.16, 0.72, -0.06]} castShadow>
        <boxGeometry args={[0.1, 0.24, 0.1]} />
        <meshStandardMaterial color="#b36a56" roughness={0.86} />
        <Outlines thickness={1.0} color="#5c4b43" />
      </mesh>
      {/* Jendela kecil bercahaya kuning hangat (emissive="#ffd27d") */}
      <mesh position={[-0.14, 0.26, 0.275]}>
        <planeGeometry args={[0.13, 0.15]} />
        <meshStandardMaterial
          color="#fff1b8"
          emissive="#ffd27d"
          emissiveIntensity={1.6}
        />
      </mesh>
      <mesh position={[0.14, 0.26, 0.275]}>
        <planeGeometry args={[0.13, 0.15]} />
        <meshStandardMaterial
          color="#fff1b8"
          emissive="#ffd27d"
          emissiveIntensity={1.6}
        />
      </mesh>
    </group>
  );
};

/**
 * 2. INSTANCED MEADOW FLORA: Ratusan sprite flora hand-drawn (rumput melengkung, bunga aster,
 *    lavender bertingkat, & dandelion berbulu halus) dengan animasi ayunan angin lembut 60fps.
 */
const InstancedMeadowFlora: React.FC = () => {
  const grassRef = useRef<THREE.InstancedMesh>(null);
  const asterRef = useRef<THREE.InstancedMesh>(null);
  const lavenderRef = useRef<THREE.InstancedMesh>(null);
  const dandelionRef = useRef<THREE.InstancedMesh>(null);

  const grassClumpTex = useMemo(() => createGrassClumpTexture(), []);
  const wildflowerClusterTex = useMemo(() => createWildflowerClusterTexture(), []);
  const lavenderSprigTex = useMemo(() => createLavenderSprigTexture(), []);
  const dandelionTex = useMemo(() => createDandelionTexture(), []);

  // Plane dengan titik poros tepat di dasar akar (y = 0) agar saat bergoyang akar tidak bergeser
  const spriteGeo = useMemo(() => {
    const geom = new THREE.PlaneGeometry(1, 1);
    geom.translate(0, 0.48, 0);
    return geom;
  }, []);

  useEffect(() => {
    return () => {
      grassClumpTex.dispose();
      wildflowerClusterTex.dispose();
      lavenderSprigTex.dispose();
      dandelionTex.dispose();
      spriteGeo.dispose();
    };
  }, [
    grassClumpTex,
    wildflowerClusterTex,
    lavenderSprigTex,
    dandelionTex,
    spriteGeo,
  ]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  // 26 rumpun rumput halus berjarak lega: mengelilingi pagar kiri, pangkal pohon kanan, & dua sudut bunga
  // Bagian tengah di belakang Polaroid sengaja dibiarkan lapang & tenang.
  const grassData = useMemo(() => {
    const coords: Array<[number, number, number]> = [
      // Sekitar pagar kayu kiri (jarang-jarang & lembut)
      [-6.1, -2.6, 0.52], [-5.2, -2.35, 0.46], [-4.3, -2.2, 0.44],
      [-3.4, -2.15, 0.46], [-2.7, -2.4, 0.42], [-4.8, -2.85, 0.48],
      [-3.8, -2.8, 0.42], [-5.7, -1.9, 0.48],
      // Pangkal pohon rindang kanan (jarang-jarang)
      [4.7, -3.2, 0.5], [5.4, -3.5, 0.54], [6.1, -3.9, 0.52],
      [4.4, -2.5, 0.46], [5.7, -2.7, 0.48], [6.4, -4.4, 0.52],
      // Penyamaran halus pangkal sudut bunga kiri & kanan
      [-5.6, 0.8, 0.52], [-5.1, 1.4, 0.48], [-5.8, -0.3, 0.5], [-4.8, 0.2, 0.44],
      [5.5, 0.9, 0.52], [5.0, 1.45, 0.48], [5.8, -0.2, 0.5], [4.9, 0.3, 0.44],
      // Aksen sangat jarang di padang tengah agar tetap terbuka & lapang
      [-2.1, -1.65, 0.36], [-0.85, -1.95, 0.34], [0.95, -1.85, 0.36], [2.4, -1.75, 0.38],
    ];
    return coords.map(([x, z, s], idx) => ({
      x,
      y: getTerrainHeight(x, z) - 0.04,
      z,
      s,
      rotY: ((idx % 7) - 3) * 0.14,
      phase: idx * 0.46,
    }));
  }, []);

  // 10 rumpun bunga aster ungu-lavender: DIKELOMPOKKAN HANYA DI 2 SUDUT (kiri pagar & kanan keranjang)
  const asterData = useMemo(() => {
    const coords: Array<[number, number, number]> = [
      // Sudut Kiri (di depan & samping kiri pagar kayu)
      [-5.85, 1.35, 0.94], [-5.3, 0.95, 0.88], [-4.95, 1.55, 0.8],
      [-5.65, 0.25, 0.9], [-5.15, -0.35, 0.82],
      // Sudut Kanan (di sebelah kanan keranjang piknik)
      [5.0, 1.45, 0.9], [5.55, 1.05, 0.96], [5.85, 1.55, 0.86],
      [5.3, 0.35, 0.88], [5.65, -0.25, 0.84],
    ];
    return coords.map(([x, z, s], idx) => ({
      x,
      y: getTerrainHeight(x, z) - 0.03,
      z,
      s,
      phase: idx * 0.62,
    }));
  }, []);

  // 13 tangkai lavender: 5 di sudut kiri, 5 di sudut kanan, + 3 kuncup mungil super jarang di padang tengah
  const lavenderData = useMemo(() => {
    const coords: Array<[number, number, number]> = [
      // Sudut Kiri (di depan & samping kiri pagar kayu)
      [-6.05, 0.85, 0.9], [-5.5, 1.2, 0.86], [-5.05, 0.6, 0.82],
      [-5.4, -0.1, 0.88], [-4.85, -0.65, 0.76],
      // Sudut Kanan (di sebelah kanan keranjang piknik)
      [4.85, 1.15, 0.86], [5.4, 1.35, 0.9], [5.15, 0.55, 0.82],
      [5.6, -0.05, 0.88], [5.05, -0.6, 0.76],
      // 3 kuncup kecil sangat jarang di padang tengah belakang Polaroid
      [-2.2, -1.55, 0.34], [0.7, -1.75, 0.32], [2.45, -1.6, 0.35],
    ];
    return coords.map(([x, z, s], idx) => ({
      x,
      y: getTerrainHeight(x, z) - 0.03,
      z,
      s,
      phase: idx * 0.58,
    }));
  }, []);

  // 3 tangkai dandelion tipis di padang rumput terbuka belakang Polaroid
  const dandelionData = useMemo(() => {
    const coords: Array<[number, number, number]> = [
      [1.32, -1.55, 0.66],
      [1.72, -1.8, 0.56],
      [-2.55, -1.68, 0.48],
    ];
    return coords.map(([x, z, s], idx) => ({
      x,
      y: getTerrainHeight(x, z) - 0.02,
      z,
      s,
      phase: idx * 0.74,
    }));
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (grassRef.current) {
      grassData.forEach((g, idx) => {
        const sway = Math.sin(t * 1.65 + g.phase) * 0.12;
        dummy.position.set(g.x, g.y, g.z);
        dummy.rotation.set(0, g.rotY, sway);
        dummy.scale.set(g.s, g.s, 1);
        dummy.updateMatrix();
        grassRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      grassRef.current.instanceMatrix.needsUpdate = true;
    }

    if (asterRef.current) {
      asterData.forEach((a, idx) => {
        const sway = Math.sin(t * 1.45 + a.phase) * 0.09;
        dummy.position.set(a.x, a.y, a.z);
        dummy.rotation.set(0, ((idx % 5) - 2) * 0.1, sway);
        dummy.scale.set(a.s, a.s, 1);
        dummy.updateMatrix();
        asterRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      asterRef.current.instanceMatrix.needsUpdate = true;
    }

    if (lavenderRef.current) {
      lavenderData.forEach((lv, idx) => {
        const sway = Math.sin(t * 1.55 + lv.phase) * 0.11;
        dummy.position.set(lv.x, lv.y, lv.z);
        dummy.rotation.set(0, ((idx % 5) - 2) * 0.12, sway);
        dummy.scale.set(lv.s, lv.s, 1);
        dummy.updateMatrix();
        lavenderRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      lavenderRef.current.instanceMatrix.needsUpdate = true;
    }

    if (dandelionRef.current) {
      dandelionData.forEach((d, idx) => {
        const sway = Math.sin(t * 1.35 + d.phase) * 0.1;
        dummy.position.set(d.x, d.y, d.z);
        dummy.rotation.set(0, ((idx % 3) - 1) * 0.08, sway);
        dummy.scale.set(d.s, d.s, 1);
        dummy.updateMatrix();
        dandelionRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      dandelionRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Rumpun Rumput Liar Melengkung Lembut (transparent + depthWrite=false agar alpha fade pangkal menyatu dengan tanah) */}
      <instancedMesh
        ref={grassRef}
        args={[spriteGeo, undefined, grassData.length]}
      >
        <meshStandardMaterial
          map={grassClumpTex}
          transparent
          depthWrite={false}
          alphaTest={0.01}
          side={THREE.DoubleSide}
          roughness={0.94}
        />
      </instancedMesh>

      {/* Rumpun Bunga Aster Ungu-Lavender & Kuning */}
      <instancedMesh
        ref={asterRef}
        args={[spriteGeo, undefined, asterData.length]}
      >
        <meshStandardMaterial
          map={wildflowerClusterTex}
          alphaTest={0.45}
          side={THREE.DoubleSide}
          roughness={0.86}
        />
      </instancedMesh>

      {/* Tangkai Bunga Lavender Bertingkat */}
      <instancedMesh
        ref={lavenderRef}
        args={[spriteGeo, undefined, lavenderData.length]}
      >
        <meshStandardMaterial
          map={lavenderSprigTex}
          alphaTest={0.45}
          side={THREE.DoubleSide}
          roughness={0.86}
        />
      </instancedMesh>

      {/* Dandelion Berbulu Halus */}
      <instancedMesh
        ref={dandelionRef}
        args={[spriteGeo, undefined, dandelionData.length]}
      >
        <meshStandardMaterial
          map={dandelionTex}
          alphaTest={0.45}
          side={THREE.DoubleSide}
          emissive="#fff3cc"
          emissiveIntensity={0.18}
          roughness={0.85}
        />
      </instancedMesh>
    </group>
  );
};

/**
 * 1 & 2 & 3. MEDAN BUKIT 3D BERVOLUME + POHON PINUS & RINDANG 3D + PONDOK LEMBAH 3D
 *            + AWAN CUMULUS 3D BER-OUTLINE + BURUNG + BINTANG + DANDELION TERBANG
 */
const SunsetLandscape3D: React.FC = () => {
  const skyTexture = useMemo(() => createSunsetSkyTexture(), []);
  const terrainTexture = useMemo(() => createPainterlyTerrainTexture(), []);

  const cloudRefs = useRef<Array<THREE.Group | null>>([]);
  const starRefs = useRef<Array<THREE.Mesh | null>>([]);
  const birdRefs = useRef<Array<THREE.Group | null>>([]);
  const wingLeftRefs = useRef<Array<THREE.Mesh | null>>([]);
  const wingRightRefs = useRef<Array<THREE.Mesh | null>>([]);
  const dandelionAirRefs = useRef<Array<THREE.Mesh | null>>([]);
  const sunHaloRef = useRef<THREE.Mesh>(null);

  // Mesh medan bukit 3D bergelombang (PlaneGeometry dengan vertex displacement)
  const terrainGeo = useMemo(() => {
    const geom = new THREE.PlaneGeometry(28, 18, 56, 36);
    geom.rotateX(-Math.PI / 2);
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i) - 4.8; // membentang dari z = -13.8 (bukit jauh) hingga z = +4.2 (depan)
      pos.setZ(i, z);
      pos.setY(i, getTerrainHeight(x, z));
    }
    geom.computeVertexNormals();
    return geom;
  }, []);

  useEffect(() => {
    return () => {
      skyTexture.dispose();
      terrainTexture.dispose();
      terrainGeo.dispose();
    };
  }, [skyTexture, terrainTexture, terrainGeo]);

  // 18 bintang redup di langit atas
  const stars = useMemo(
    () =>
      Array.from({ length: 18 }, (_, idx) => ({
        x: -11.5 + ((idx * 3.7) % 23),
        y: 5.0 + ((idx * 1.15) % 3.2),
        z: -16.1,
        size: 0.042 + (idx % 3) * 0.02,
        phase: idx * 1.15,
        speed: 1.5 + (idx % 4) * 0.45,
      })),
    []
  );

  // 5 awan cumulus 3D tersebar rapi di langit atas (tidak bertumpuk di tengah)
  const clouds = useMemo(
    () => [
      { x: -6.2, y: 5.1, z: -14.4, scale: 1.22, speed: 0.085 },
      { x: -1.1, y: 4.35, z: -13.9, scale: 0.92, speed: 0.075 },
      { x: 2.5, y: 5.85, z: -15.0, scale: 1.32, speed: 0.08 },
      { x: 6.6, y: 5.35, z: -14.6, scale: 1.08, speed: 0.09 },
      { x: 10.2, y: 4.75, z: -14.2, scale: 1.0, speed: 0.082 },
    ],
    []
  );

  // 4 burung kecil meluncur di langit kanan atas
  const birds = useMemo(
    () => [
      { x: 2.2, y: 3.45, z: -11.8, speed: 0.38, phase: 0, scale: 0.82 },
      { x: 1.5, y: 3.68, z: -12.0, speed: 0.38, phase: 0.9, scale: 0.7 },
      { x: 0.85, y: 3.3, z: -11.6, speed: 0.38, phase: 1.7, scale: 0.64 },
      { x: 0.15, y: 3.55, z: -12.1, speed: 0.38, phase: 2.5, scale: 0.58 },
    ],
    []
  );

  // Pohon pinus 3D di punggung bukit kiri, tengah-kanan, dan puncak bukit jauh
  const pinePositions = useMemo(
    () => [
      // Punggung bukit kiri
      { x: -5.4, z: -6.8, s: 1.0 },
      { x: -4.6, z: -7.4, s: 0.86 },
      { x: -3.9, z: -6.6, s: 0.94 },
      { x: -3.1, z: -7.2, s: 0.78 },
      // Gugusan puncak bukit kiri jauh
      { x: -5.0, z: -10.8, s: 0.65 },
      { x: -4.3, z: -11.2, s: 0.72 },
      // Lereng bukit tengah-kanan
      { x: 2.2, z: -6.6, s: 0.95 },
      { x: 2.95, z: -7.1, s: 1.06 },
      { x: 3.7, z: -6.5, s: 0.88 },
      { x: 4.45, z: -7.0, s: 0.96 },
      // Gugusan kecil puncak bukit jauh kanan
      { x: 5.2, z: -11.0, s: 0.68 },
      { x: 5.9, z: -11.4, s: 0.6 },
    ],
    []
  );

  // 14 benih dandelion putih-emas melayang terbawa angin sore
  const dandelionAir = useMemo(
    () =>
      Array.from({ length: 14 }, (_, idx) => ({
        startX: -8 + ((idx * 1.25) % 16),
        baseY: 0.4 + (idx % 5) * 0.52,
        z: -3.4 + (idx % 4) * 1.4,
        speed: 0.45 + (idx % 4) * 0.12,
        phase: idx * 0.85,
        size: 0.032 + (idx % 3) * 0.011,
      })),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (sunHaloRef.current) {
      const s = 1 + Math.sin(t * 1.2) * 0.04;
      sunHaloRef.current.scale.set(s, s, 1);
    }

    stars.forEach((st, idx) => {
      const mesh = starRefs.current[idx];
      if (!mesh) return;
      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.25 + 0.6 * (0.5 + 0.5 * Math.sin(t * st.speed + st.phase));
    });

    clouds.forEach((c, idx) => {
      const grp = cloudRefs.current[idx];
      if (!grp) return;
      const span = 28;
      const wrappedX = ((((c.x + t * c.speed + 14) % span) + span) % span) - 14;
      grp.position.x = wrappedX;
    });

    birds.forEach((b, idx) => {
      const grp = birdRefs.current[idx];
      if (grp) {
        const span = 24;
        const wrappedX = ((((b.x + t * b.speed + 12) % span) + span) % span) - 12;
        grp.position.x = wrappedX;
        grp.position.y = b.y + Math.sin(t * 1.4 + b.phase) * 0.12;
      }
      const flap = Math.sin(t * 5.2 + b.phase) * 0.55;
      if (wingLeftRefs.current[idx]) {
        wingLeftRefs.current[idx]!.rotation.z = 0.18 + flap;
      }
      if (wingRightRefs.current[idx]) {
        wingRightRefs.current[idx]!.rotation.z = -0.18 - flap;
      }
    });

    dandelionAir.forEach((d, idx) => {
      const mesh = dandelionAirRefs.current[idx];
      if (!mesh) return;
      const span = 18;
      const wx = ((((d.startX + t * d.speed + 9) % span) + span) % span) - 9;
      mesh.position.x = wx;
      mesh.position.y = d.baseY + Math.sin(t * 1.5 + d.phase) * 0.24;
    });
  });

  return (
    <group>
      {/* Latar Langit Senja Golden Hour */}
      <mesh position={[0, 4.8, -16.8]}>
        <planeGeometry args={[42, 16]} />
        <meshBasicMaterial map={skyTexture} />
      </mesh>

      {/* Matahari Senja Golden Hour Lembut & Bercahaya di Balik Lembah Tengah */}
      <group position={[-1.0, 2.05, -15.8]}>
        <mesh position={[0, 0, -0.09]}>
          <circleGeometry args={[3.9, 36]} />
          <meshBasicMaterial color="#ffdca0" transparent opacity={0.22} />
        </mesh>
        <mesh ref={sunHaloRef} position={[0, 0, -0.05]}>
          <circleGeometry args={[2.3, 32]} />
          <meshBasicMaterial color="#ffebb8" transparent opacity={0.34} />
        </mesh>
        <mesh>
          <circleGeometry args={[0.96, 32]} />
          <meshBasicMaterial color="#fffce6" transparent opacity={0.88} />
        </mesh>
      </group>

      {/* Awan Besar Lembut Memeluk Horizon Kiri & Kanan di Balik Bukit */}
      <group position={[-10.4, 2.55, -15.2]} scale={1.75}>
        <mesh position={[0, 0.35, -0.08]} scale={[1.8, 0.9, 0.6]}>
          <sphereGeometry args={[0.9, 14, 12]} />
          <meshBasicMaterial color="#e6c4dc" />
        </mesh>
        <mesh position={[1.25, 0.05, 0.02]} scale={[1.5, 0.75, 0.6]}>
          <sphereGeometry args={[0.78, 14, 12]} />
          <meshBasicMaterial color="#f5d5cf" />
        </mesh>
        <mesh position={[-0.75, -0.1, 0.04]} scale={[1.7, 0.72, 0.6]}>
          <sphereGeometry args={[0.85, 14, 12]} />
          <meshBasicMaterial color="#ffe5c4" />
        </mesh>
      </group>
      <group position={[10.6, 2.7, -15.2]} scale={1.8}>
        <mesh position={[0, 0.3, -0.08]} scale={[1.85, 0.9, 0.6]}>
          <sphereGeometry args={[0.9, 14, 12]} />
          <meshBasicMaterial color="#e8c6dd" />
        </mesh>
        <mesh position={[-1.2, 0.0, 0.02]} scale={[1.5, 0.72, 0.6]}>
          <sphereGeometry args={[0.76, 14, 12]} />
          <meshBasicMaterial color="#f8dacb" />
        </mesh>
        <mesh position={[0.8, -0.1, 0.04]} scale={[1.65, 0.7, 0.6]}>
          <sphereGeometry args={[0.84, 14, 12]} />
          <meshBasicMaterial color="#ffe6c6" />
        </mesh>
      </group>

      {/* Bintang-Bintang Pertama Berkedip di Langit Atas */}
      {stars.map((st, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            starRefs.current[idx] = el;
          }}
          position={[st.x, st.y, st.z]}
        >
          <circleGeometry args={[st.size, 6]} />
          <meshBasicMaterial color="#fffbe6" transparent opacity={0.6} />
        </mesh>
      ))}

      {/* Awan Cumulus 3D Pastel Lembut Tanpa Garis Outline Kaku */}
      {clouds.map((c, idx) => (
        <group
          key={idx}
          ref={(el) => {
            cloudRefs.current[idx] = el;
          }}
          position={[c.x, c.y, c.z]}
          scale={c.scale}
        >
          <mesh position={[-0.28, 0.26, -0.06]} scale={[1.25, 0.7, 0.6]}>
            <sphereGeometry args={[0.6, 12, 10]} />
            <meshBasicMaterial color="#e5c3dc" />
          </mesh>
          <mesh position={[0.45, 0.32, -0.05]} scale={[1.12, 0.64, 0.6]}>
            <sphereGeometry args={[0.54, 12, 10]} />
            <meshBasicMaterial color="#ecc9df" />
          </mesh>
          <mesh position={[0, 0.0, 0.04]} scale={[1.82, 0.56, 0.58]}>
            <sphereGeometry args={[0.62, 12, 10]} />
            <meshBasicMaterial color="#ffe7c8" />
          </mesh>
          <mesh position={[-0.92, -0.05, 0.02]} scale={[1.2, 0.45, 0.52]}>
            <sphereGeometry args={[0.52, 10, 10]} />
            <meshBasicMaterial color="#ffdcb8" />
          </mesh>
          <mesh position={[0.96, -0.04, 0.03]} scale={[1.25, 0.46, 0.52]}>
            <sphereGeometry args={[0.5, 10, 10]} />
            <meshBasicMaterial color="#ffebd0" />
          </mesh>
        </group>
      ))}

      {/* Kawanan Burung Kecil di Langit Kanan Atas */}
      {birds.map((b, idx) => (
        <group
          key={idx}
          ref={(el) => {
            birdRefs.current[idx] = el;
          }}
          position={[b.x, b.y, b.z]}
          scale={b.scale}
        >
          <mesh
            ref={(el) => {
              wingLeftRefs.current[idx] = el;
            }}
            position={[-0.12, 0, 0]}
          >
            <boxGeometry args={[0.24, 0.028, 0.04]} />
            <meshBasicMaterial color="#6a5266" />
          </mesh>
          <mesh
            ref={(el) => {
              wingRightRefs.current[idx] = el;
            }}
            position={[0.12, 0, 0]}
          >
            <boxGeometry args={[0.24, 0.028, 0.04]} />
            <meshBasicMaterial color="#6a5266" />
          </mesh>
        </group>
      ))}

      {/* MEDAN BUKIT & LEMBAH 3D BERVOLUME BERTEKSTUR RUMPUT PAINTERLY (tanpa garis bayangan tajam memotong bukit) */}
      <mesh geometry={terrainGeo}>
        <meshStandardMaterial
          map={terrainTexture}
          roughness={0.94}
          metalness={0.0}
        />
      </mesh>

      {/* Pohon Pinus 3D Berlapis dengan Outlines Sketsa */}
      {pinePositions.map((p, idx) => (
        <PineTree3D key={idx} x={p.x} z={p.z} scale={p.s} />
      ))}

      {/* 2 Pohon Daun Rindang 3D di Sisi Kanan Bukit + 2 Pohon Rindang Tambahan di Punggung Bukit Kanan Atas */}
      <LeafyTree3D x={5.4} z={-3.4} scale={1.15} />
      <LeafyTree3D x={6.5} z={-4.6} scale={1.38} />
      <LeafyTree3D x={4.8} z={-8.2} scale={0.95} />
      <LeafyTree3D x={6.3} z={-9.0} scale={0.84} />

      {/* 2 Rumah Pondok Kecil 3D di Lembah Tengah (digeser sedikit lebih tinggi/jauh agar bebas dari badge Kenangan 1/5) */}
      <ValleyCottage3D x={-1.55} z={-9.6} scale={0.9} rotY={0.22} />
      <ValleyCottage3D x={-0.12} z={-9.2} scale={0.82} rotY={-0.18} />

      {/* Pagar Kayu Pedesaan Rendah 3D di Tepi Punggung Bukit Sebelah Kiri */}
      <group position={[-4.5, getTerrainHeight(-4.5, -2.5), -2.5]} rotation={[0, 0.16, 0]}>
        {[-1.8, -0.9, 0, 0.9, 1.8].map((px, idx) => (
          <mesh key={idx} position={[px, 0.34, 0]} castShadow>
            <boxGeometry args={[0.1, 0.72, 0.1]} />
            <meshStandardMaterial color="#9c7e65" roughness={0.9} />
            <Outlines thickness={1.2} color="#5c4b43" />
          </mesh>
        ))}
        <mesh position={[0, 0.52, 0.04]} castShadow>
          <boxGeometry args={[3.95, 0.08, 0.055]} />
          <meshStandardMaterial color="#ab8b70" roughness={0.9} />
          <Outlines thickness={1.1} color="#5c4b43" />
        </mesh>
        <mesh position={[0, 0.28, 0.04]} castShadow>
          <boxGeometry args={[3.95, 0.08, 0.055]} />
          <meshStandardMaterial color="#ab8b70" roughness={0.9} />
          <Outlines thickness={1.1} color="#5c4b43" />
        </mesh>
      </group>

      {/* InstancedMesh: Puluhan Rumpun Rumput Halus, Lavender Pastel & Dandelion Bulat */}
      <InstancedMeadowFlora />

      {/* Benih Dandelion Putih-Emas Melayang di Udara Sore */}
      {dandelionAir.map((d, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            dandelionAirRefs.current[idx] = el;
          }}
          position={[d.startX, d.baseY, d.z]}
        >
          <sphereGeometry args={[d.size, 6, 6]} />
          <meshBasicMaterial color="#fff9df" transparent opacity={0.82} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * HAMPARAN KAIN PIKNIK KOTAK-KOTAK + RUMBAI + KERANJANG ANYAMAN DETAIL
 * + LENTERA KACA BERBINGKAI MENYALA + PIRING KAYU CROISSANT DI SUDUT KANAN (TIDAK DIUBAH)
 */
const PicnicBlanketAndProps: React.FC = () => {
  const plaidTexture = useMemo(() => createPicnicPlaidTexture(), []);
  const wickerTexture = useMemo(() => createWickerTexture(), []);

  const blanketGeo = useMemo(() => {
    const geom = new THREE.PlaneGeometry(9.6, 4.6, 20, 12);
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const edgeX = Math.max(0, (Math.abs(x) - 3.6) / 1.2);
      const edgeY = Math.max(0, (Math.abs(y) - 1.6) / 0.7);
      const ripple =
        Math.sin(x * 2.4 + y * 1.8) * 0.025 * Math.min(1, edgeX + edgeY);
      pos.setZ(i, ripple);
    }
    geom.computeVertexNormals();
    return geom;
  }, []);

  const basketHandleGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.52, 0.36, 0),
      new THREE.Vector3(-0.4, 0.88, 0),
      new THREE.Vector3(0.4, 0.88, 0),
      new THREE.Vector3(0.52, 0.36, 0),
    ]);
    return new THREE.TubeGeometry(curve, 20, 0.042, 8, false);
  }, []);

  const woodenPlateGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.24, 0.0),
      new THREE.Vector2(0.36, 0.04),
      new THREE.Vector2(0.38, 0.065),
      new THREE.Vector2(0.35, 0.072),
      new THREE.Vector2(0.22, 0.032),
      new THREE.Vector2(0.0, 0.032),
    ];
    return new THREE.LatheGeometry(pts, 24);
  }, []);

  const croissantGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.18, 0.05, 0.09),
      new THREE.Vector3(-0.1, 0.11, -0.04),
      new THREE.Vector3(0.0, 0.13, -0.08),
      new THREE.Vector3(0.1, 0.11, -0.04),
      new THREE.Vector3(0.18, 0.05, 0.09),
    ]);
    return new THREE.TubeGeometry(curve, 18, 0.065, 10, false);
  }, []);

  useEffect(() => {
    return () => {
      plaidTexture.dispose();
      wickerTexture.dispose();
      blanketGeo.dispose();
      basketHandleGeo.dispose();
      woodenPlateGeo.dispose();
      croissantGeo.dispose();
    };
  }, [
    plaidTexture,
    wickerTexture,
    blanketGeo,
    basketHandleGeo,
    woodenPlateGeo,
    croissantGeo,
  ]);

  const frontFringes = useMemo(
    () => Array.from({ length: 34 }, (_, i) => -4.62 + (i / 33) * 9.24),
    []
  );

  return (
    <group position={[0, -0.14, 1.3]}>
      <mesh
        geometry={blanketGeo}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <meshStandardMaterial map={plaidTexture} roughness={0.92} />
      </mesh>

      {frontFringes.map((fx, idx) => (
        <mesh
          key={idx}
          position={[fx, -0.015, 2.38]}
          rotation={[0, (idx % 3 - 1) * 0.12, 0]}
        >
          <boxGeometry args={[0.045, 0.015, 0.22]} />
          <meshStandardMaterial color="#f5ebd8" roughness={0.95} />
        </mesh>
      ))}

      <ContactShadows
        position={[2.7, 0.01, 0.2]}
        frames={1}
        resolution={512}
        opacity={0.34}
        scale={5.2}
        blur={2.0}
        far={2.2}
        color="#5c3f2b"
      />

      {/* Keranjang Piknik Anyaman Detail */}
      <group position={[3.35, 0.02, -0.45]} rotation={[0, -0.42, 0]}>
        <RoundedBox
          args={[1.14, 0.56, 0.78]}
          radius={0.08}
          smoothness={3}
          position={[0, 0.28, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial map={wickerTexture} roughness={0.85} />
          <Outlines thickness={1.4} color="#4a3a37" />
        </RoundedBox>
        <RoundedBox
          args={[0.56, 0.09, 0.82]}
          radius={0.035}
          smoothness={2}
          position={[-0.29, 0.58, 0]}
          rotation={[0, 0, 0.04]}
          castShadow
        >
          <meshStandardMaterial map={wickerTexture} color="#e2b786" roughness={0.82} />
          <Outlines thickness={1.4} color="#4a3a37" />
        </RoundedBox>
        <RoundedBox
          args={[0.56, 0.09, 0.82]}
          radius={0.035}
          smoothness={2}
          position={[0.29, 0.58, 0]}
          rotation={[0, 0, -0.04]}
          castShadow
        >
          <meshStandardMaterial map={wickerTexture} color="#e2b786" roughness={0.82} />
          <Outlines thickness={1.4} color="#4a3a37" />
        </RoundedBox>
        <mesh position={[0.04, 0.45, 0.41]} rotation={[0.28, 0, -0.06]} castShadow>
          <boxGeometry args={[0.72, 0.24, 0.03]} />
          <meshStandardMaterial map={plaidTexture} roughness={0.9} />
          <Outlines thickness={1.2} color="#4a3a37" />
        </mesh>
        <mesh geometry={basketHandleGeo} position={[0, 0.22, 0]} castShadow>
          <meshStandardMaterial map={wickerTexture} color="#c38e59" roughness={0.8} />
          <Outlines thickness={1.4} color="#4a3a37" />
        </mesh>
      </group>

      {/* Lentera Kaca Klasik Berbingkai Menyala Hangat */}
      <group position={[2.28, 0.02, 0.08]}>
        <mesh position={[0, 0.045, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.2, 0.23, 0.09, 16]} />
          <meshStandardMaterial color="#6a564b" roughness={0.5} metalness={0.35} />
          <Outlines thickness={1.4} color="#4a3a37" />
        </mesh>
        {[
          [-0.14, -0.14],
          [0.14, -0.14],
          [-0.14, 0.14],
          [0.14, 0.14],
        ].map(([px, pz], idx) => (
          <mesh key={idx} position={[px, 0.28, pz]} castShadow>
            <cylinderGeometry args={[0.014, 0.014, 0.42, 6]} />
            <meshStandardMaterial color="#5c493f" roughness={0.5} metalness={0.4} />
          </mesh>
        ))}
        <mesh position={[0, 0.28, 0]}>
          <cylinderGeometry args={[0.155, 0.155, 0.4, 16]} />
          <meshStandardMaterial
            color="#fff6d6"
            emissive="#ffe09e"
            emissiveIntensity={0.35}
            transparent
            opacity={0.42}
            roughness={0.16}
          />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.045, 0.05, 0.14, 10]} />
          <meshStandardMaterial color="#fff8e8" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.27, 0]}>
          <sphereGeometry args={[0.068, 12, 12]} />
          <meshBasicMaterial color="#fff6c0" />
        </mesh>
        <mesh position={[0, 0.54, 0]} castShadow>
          <coneGeometry args={[0.23, 0.17, 16]} />
          <meshStandardMaterial color="#6a564b" roughness={0.5} metalness={0.35} />
          <Outlines thickness={1.4} color="#4a3a37" />
        </mesh>
        <mesh position={[0, 0.67, 0]}>
          <torusGeometry args={[0.065, 0.015, 8, 16]} />
          <meshStandardMaterial color="#7d6658" roughness={0.45} metalness={0.45} />
        </mesh>
        <pointLight
          position={[0, 0.3, 0]}
          color="#ffdca0"
          intensity={1.45}
          distance={4.2}
          decay={2}
        />
      </group>

      {/* Piring Kayu Kecil Berisi Croissant Sketsa */}
      <group position={[2.86, 0.02, 0.56]} rotation={[0, 0.35, 0]}>
        <mesh geometry={woodenPlateGeo} castShadow receiveShadow>
          <meshStandardMaterial color="#d8b084" roughness={0.78} />
          <Outlines thickness={1.4} color="#4a3a37" />
        </mesh>
        <mesh geometry={croissantGeo} position={[0, 0.03, 0.02]} castShadow>
          <meshStandardMaterial color="#df9e59" roughness={0.72} />
          <Outlines thickness={1.3} color="#4a3a37" />
        </mesh>
      </group>
    </group>
  );
};

/**
 * Latar Piknik Senja 3D Penuh di Atas Bukit (fixed inset-0 z-0 pointer-events-none).
 */
export const Stage4Picnic3D: React.FC = () => {
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -((e.clientY / window.innerHeight) * 2 - 1);
      mouseRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      mouseRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none"
      aria-hidden="true"
    >
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [0, 1.8, 6.5], fov: 44 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.84} color="#ffebd6" />
        <hemisphereLight args={['#fde2c4', '#7f9b6e', 0.62]} />
        {/* Cahaya matahari senja hangat dari arah lembah kiri menyinari bukit 3D & pepohonan */}
        <directionalLight
          position={[-4.5, 4.8, -6.5]}
          intensity={1.55}
          color="#ffd8aa"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={1}
          shadow-camera-far={24}
          shadow-camera-left={-10}
          shadow-camera-right={10}
          shadow-camera-top={8}
          shadow-camera-bottom={-4}
        />

        <ScenePrewarmer />
        <PicnicCameraRig mouseRef={mouseRef} />

        <SunsetLandscape3D />
        <PicnicBlanketAndProps />

        {/* Kunang-kunang & Benih Cahaya Emas di Atas Padang Rumput */}
        <Sparkles
          count={48}
          scale={[11.5, 4.2, 6.5]}
          position={[0, 1.9, -2.5]}
          size={3.0}
          speed={0.35}
          opacity={0.78}
          color="#fff1b8"
        />
      </Canvas>
    </div>
  );
};
