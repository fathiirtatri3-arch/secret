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
 * Tekstur serat kayu hangat prosedural untuk permukaan meja & tempat pensil 3D.
 */
function createWoodTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#ead2b8');
    grad.addColorStop(0.5, '#e0c2a2');
    grad.addColorStop(1, '#d6b491');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 72; i++) {
      const y = (i / 72) * 512;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= 512; x += 28) {
        const wave = Math.sin(x * 0.015 + i * 0.48) * 3.2;
        ctx.lineTo(x, y + wave);
      }
      ctx.strokeStyle =
        i % 3 === 0 ? 'rgba(154, 112, 78, 0.14)' : 'rgba(255, 248, 236, 0.13)';
      ctx.lineWidth = i % 4 === 0 ? 2 : 1;
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2.5, 1.5);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Tekstur langit senja hangat di luar jendela.
 */
function createSunsetTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#f5c7a9');
    grad.addColorStop(0.45, '#fde4c8');
    grad.addColorStop(0.82, '#f9cfa6');
    grad.addColorStop(1, '#f4b58f');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    const sunGrad = ctx.createRadialGradient(176, 154, 6, 176, 154, 72);
    sunGrad.addColorStop(0, 'rgba(255, 253, 240, 0.95)');
    sunGrad.addColorStop(0.45, 'rgba(255, 236, 194, 0.5)');
    sunGrad.addColorStop(1, 'rgba(255, 224, 178, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, 256, 256);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Tekstur ilustrasi sketsa bulan sabit & bintang untuk pigura dinding kiri atas.
 */
function createMoonSketchTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 300;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Kertas sketsa krem hangat
    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(0, 0, 256, 300);

    // Garis tepi dalam halus
    ctx.strokeStyle = 'rgba(156, 126, 102, 0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, 220, 264);

    // Bulan sabit pastel emas dengan garis sketsa tangan
    ctx.save();
    ctx.beginPath();
    ctx.arc(124, 140, 48, 0.45, Math.PI * 1.68, false);
    ctx.arc(146, 130, 38, Math.PI * 1.55, 0.55, true);
    ctx.closePath();
    ctx.fillStyle = '#f6d88b';
    ctx.fill();
    ctx.strokeStyle = '#4a3a37';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.restore();

    // Bintang-bintang sketsa kecil
    const drawStar = (cx: number, cy: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r * 0.28, cy - r * 0.28);
      ctx.lineTo(cx + r, cy);
      ctx.lineTo(cx + r * 0.28, cy + r * 0.28);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r * 0.28, cy + r * 0.28);
      ctx.lineTo(cx - r, cy);
      ctx.lineTo(cx - r * 0.28, cy - r * 0.28);
      ctx.closePath();
      ctx.fillStyle = '#f4cb6e';
      ctx.fill();
      ctx.strokeStyle = '#4a3a37';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    };

    drawStar(182, 86, 15);
    drawStar(72, 92, 10);
    drawStar(176, 198, 11);
    drawStar(86, 214, 8);

    // Garis awan sketsa tipis di bawah bulan
    ctx.strokeStyle = '#8d7568';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(64, 240);
    ctx.quadraticCurveTo(100, 226, 132, 238);
    ctx.quadraticCurveTo(164, 228, 192, 242);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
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
 * Interactive Camera Parallax 3D mengikuti kursor mouse secara halus.
 */
const ParallaxCameraRig: React.FC<{
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
}> = ({ mouseRef }) => {
  const { camera } = useThree();

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const factor = 1 - Math.exp(-3.2 * dt);
    const targetX = mouseRef.current.x * 0.42;
    const targetY = 2.4 + mouseRef.current.y * 0.2;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, factor);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, factor);
    camera.lookAt(0, 0.25, -0.3);
  });

  return null;
};

/**
 * Meja Kayu Kamar 3D bertekstur serat kayu hangat.
 */
const WoodenDesk: React.FC = () => {
  const woodTexture = useMemo(() => createWoodTexture(), []);

  useEffect(() => () => woodTexture.dispose(), [woodTexture]);

  return (
    <group position={[0, -0.85, 0.7]}>
      <mesh receiveShadow castShadow>
        <boxGeometry args={[12.8, 0.34, 5.4]} />
        <meshStandardMaterial
          map={woodTexture}
          roughness={0.82}
          metalness={0.02}
        />
      </mesh>
      <mesh position={[0, -0.06, 2.74]} receiveShadow castShadow>
        <boxGeometry args={[12.8, 0.42, 0.14]} />
        <meshStandardMaterial color="#cfa987" roughness={0.78} />
      </mesh>
      <mesh position={[0, -0.45, 2.4]} receiveShadow>
        <boxGeometry args={[11.6, 0.52, 0.2]} />
        <meshStandardMaterial color="#c49c79" roughness={0.85} />
      </mesh>
    </group>
  );
};

/**
 * Tirai / Gorden Kain 3D Melambai Kena Angin Sore.
 */
const SwayingCurtain: React.FC<{
  position: [number, number, number];
  phaseOffset?: number;
}> = ({ position, phaseOffset = 0 }) => {
  const meshRef = useRef<THREE.Mesh>(null);

  const geometry = useMemo(() => {
    const geom = new THREE.PlaneGeometry(0.92, 2.85, 8, 14);
    const pos = geom.attributes.position;
    const baseX = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      baseX[i] = pos.getX(i);
    }
    geom.userData.baseX = baseX;
    return geom;
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const pos = geometry.attributes.position;
    const baseX = geometry.userData.baseX as Float32Array;
    const t = clock.getElapsedTime();

    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const x = baseX[i];
      const dropFactor = THREE.MathUtils.clamp((1.425 - y) / 2.85, 0, 1);
      const fold = Math.sin(x * 7.5) * 0.05;
      const breeze =
        Math.sin(t * 1.45 - y * 1.6 + phaseOffset) * 0.14 * dropFactor;
      const swayX =
        Math.cos(t * 1.1 + phaseOffset) * 0.06 * dropFactor * dropFactor;

      pos.setZ(i, fold + breeze);
      pos.setX(i, x + swayX);
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
  });

  return (
    <mesh ref={meshRef} geometry={geometry} position={position} castShadow>
      <meshStandardMaterial
        color="#fffaf0"
        roughness={0.92}
        transparent
        opacity={0.86}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};

/**
 * 3. DINDING LATAR BELAKANG — PIGURA SKETSA KECIL (KIRI ATAS) & JENDELA SENJA (KANAN ATAS)
 */
const RoomWallAndWindow: React.FC = () => {
  const sunsetTexture = useMemo(() => createSunsetTexture(), []);
  const moonSketchTexture = useMemo(() => createMoonSketchTexture(), []);

  useEffect(() => {
    return () => {
      sunsetTexture.dispose();
      moonSketchTexture.dispose();
    };
  }, [sunsetTexture, moonSketchTexture]);

  return (
    <group position={[0, 0, -2.1]}>
      {/* Dinding kamar krem hangat */}
      <mesh position={[0, 2.2, -0.15]} receiveShadow>
        <planeGeometry args={[18, 9]} />
        <meshStandardMaterial color="#f7efe2" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.25, -0.08]} receiveShadow>
        <boxGeometry args={[16, 0.14, 0.08]} />
        <meshStandardMaterial color="#e5d4be" roughness={0.85} />
      </mesh>

      {/* PIGURA SKETSA KECIL TERGANTUNG DI SISI KIRI ATAS DINDING */}
      <group position={[-2.65, 2.15, 0.02]} rotation={[0, 0, 0.03]}>
        {/* Paku gantungan kuningan kecil */}
        <mesh position={[0, 1.08, 0.01]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.05, 12]} />
          <meshStandardMaterial color="#c9a55c" roughness={0.4} metalness={0.4} />
        </mesh>
        {/* Tali gantungan segitiga */}
        <mesh position={[-0.24, 0.91, 0]} rotation={[0, 0, -0.92]}>
          <cylinderGeometry args={[0.01, 0.01, 0.58, 6]} />
          <meshStandardMaterial color="#8d7463" roughness={0.9} />
        </mesh>
        <mesh position={[0.24, 0.91, 0]} rotation={[0, 0, 0.92]}>
          <cylinderGeometry args={[0.01, 0.01, 0.58, 6]} />
          <meshStandardMaterial color="#8d7463" roughness={0.9} />
        </mesh>

        {/* Bingkai kayu RoundedBox dengan garis sketsa Outlines */}
        <RoundedBox args={[1.38, 1.62, 0.08]} radius={0.03} smoothness={3} castShadow receiveShadow>
          <meshStandardMaterial color="#d6b08c" roughness={0.78} />
          <Outlines thickness={1.5} color="#4a3a37" />
        </RoundedBox>

        {/* Ilustrasi sketsa bulan sabit & bintang di dalam pigura */}
        <mesh position={[0, 0, 0.044]}>
          <planeGeometry args={[1.14, 1.38]} />
          <meshStandardMaterial map={moonSketchTexture} roughness={0.88} />
        </mesh>
      </group>

      {/* JENDELA KAYU 3D SENJA DI SISI KANAN ATAS */}
      <group position={[2.45, 2.05, 0]}>
        <mesh position={[0, 0, -0.06]}>
          <planeGeometry args={[2.5, 2.65]} />
          <meshBasicMaterial map={sunsetTexture} />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[2.46, 2.6]} />
          <meshStandardMaterial
            color="#fff8ee"
            transparent
            opacity={0.14}
            roughness={0.15}
            metalness={0.1}
          />
        </mesh>
        <mesh position={[0, 1.36, 0.05]} castShadow receiveShadow>
          <boxGeometry args={[2.76, 0.14, 0.18]} />
          <meshStandardMaterial color="#d4b08e" roughness={0.78} />
        </mesh>
        <mesh position={[0, -1.36, 0.09]} castShadow receiveShadow>
          <boxGeometry args={[2.92, 0.16, 0.28]} />
          <meshStandardMaterial color="#cfa884" roughness={0.76} />
        </mesh>
        <mesh position={[-1.31, 0, 0.05]} castShadow receiveShadow>
          <boxGeometry args={[0.14, 2.64, 0.18]} />
          <meshStandardMaterial color="#d4b08e" roughness={0.78} />
        </mesh>
        <mesh position={[1.31, 0, 0.05]} castShadow receiveShadow>
          <boxGeometry args={[0.14, 2.64, 0.18]} />
          <meshStandardMaterial color="#d4b08e" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0, 0.05]} castShadow>
          <boxGeometry args={[0.08, 2.6, 0.1]} />
          <meshStandardMaterial color="#dab999" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.08, 0.05]} castShadow>
          <boxGeometry args={[2.52, 0.08, 0.1]} />
          <meshStandardMaterial color="#dab999" roughness={0.8} />
        </mesh>
        <mesh position={[0, 1.56, 0.16]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.025, 0.025, 3.3, 10]} />
          <meshStandardMaterial color="#b58d6b" roughness={0.65} />
        </mesh>

        <SwayingCurtain position={[-1.22, 0.14, 0.16]} phaseOffset={0} />
        <SwayingCurtain position={[1.22, 0.14, 0.16]} phaseOffset={1.7} />

        <mesh position={[-1.35, -1.15, 1.45]} rotation={[0.18, -0.35, -0.34]}>
          <planeGeometry args={[2.5, 4.4]} />
          <meshBasicMaterial
            color="#ffe9c2"
            transparent
            opacity={0.11}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  );
};

/**
 * 1. SUDUT KIRI BELAKANG MEJA — TUMPUKAN 2 BUKU HARDCOVER & LAMPU MEJA KLASIK MINI
 */
const HardcoverBooksAndLamp: React.FC = () => {
  // Geometri pita pembatas buku merah tipis yang menjuntai keluar (TubeGeometry)
  const ribbonGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.45, 0.12, 0.1),
      new THREE.Vector3(0.74, 0.11, 0.14),
      new THREE.Vector3(0.86, 0.03, 0.2),
      new THREE.Vector3(0.95, 0.015, 0.24),
    ]);
    return new THREE.TubeGeometry(curve, 16, 0.016, 6, false);
  }, []);

  // Geometri alas lampu berundak (LatheGeometry)
  const lampBaseGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.32, 0.0),
      new THREE.Vector2(0.32, 0.04),
      new THREE.Vector2(0.25, 0.07),
      new THREE.Vector2(0.22, 0.11),
      new THREE.Vector2(0.08, 0.13),
      new THREE.Vector2(0.05, 0.16),
      new THREE.Vector2(0.0, 0.16),
    ];
    return new THREE.LatheGeometry(pts, 24);
  }, []);

  // Geometri kap lampu kain krem hangat melengkung (LatheGeometry)
  const lampShadeGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.42, 0.0),
      new THREE.Vector2(0.37, 0.18),
      new THREE.Vector2(0.29, 0.36),
      new THREE.Vector2(0.18, 0.48),
    ];
    return new THREE.LatheGeometry(pts, 24);
  }, []);

  // Geometri leher tiang lampu melengkung ramping (TubeGeometry)
  const lampArmGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.14, 0),
      new THREE.Vector3(-0.08, 0.65, -0.05),
      new THREE.Vector3(0.04, 1.12, 0.02),
      new THREE.Vector3(0.24, 1.06, 0.08),
    ]);
    return new THREE.TubeGeometry(curve, 20, 0.024, 8, false);
  }, []);

  useEffect(() => {
    return () => {
      ribbonGeo.dispose();
      lampBaseGeo.dispose();
      lampShadeGeo.dispose();
      lampArmGeo.dispose();
    };
  }, [ribbonGeo, lampBaseGeo, lampShadeGeo, lampArmGeo]);

  return (
    <group position={[-3.45, -0.68, -0.9]}>
      {/* BUKU HARDCOVER BAWAH (Dusty Rose, sedikit miring alami) */}
      <group position={[0, 0, 0.1]} rotation={[0, 0.18, 0]}>
        {/* Sampul bawah RoundedBox */}
        <RoundedBox args={[1.38, 0.045, 0.96]} radius={0.015} smoothness={2} position={[0, 0.022, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#cf7e7e" roughness={0.78} />
          <Outlines thickness={1.5} color="#4a3a37" />
        </RoundedBox>
        {/* Blok halaman kertas krem berlapis di dalam */}
        <mesh position={[0.02, 0.125, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.3, 0.165, 0.9]} />
          <meshStandardMaterial color="#fffdf8" roughness={0.92} />
        </mesh>
        {/* Sampul atas RoundedBox */}
        <RoundedBox args={[1.38, 0.045, 0.96]} radius={0.015} smoothness={2} position={[0, 0.228, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#d48686" roughness={0.78} />
          <Outlines thickness={1.5} color="#4a3a37" />
        </RoundedBox>
        {/* Punggung buku melengkung */}
        <mesh position={[-0.67, 0.125, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.125, 0.125, 0.96, 14, 1, false, Math.PI, Math.PI]} />
          <meshStandardMaterial color="#c47171" roughness={0.75} />
          <Outlines thickness={1.5} color="#4a3a37" />
        </mesh>
        {/* Pita pembatas buku merah menjuntai keluar */}
        <mesh geometry={ribbonGeo} castShadow>
          <meshStandardMaterial color="#b83b3b" roughness={0.65} />
        </mesh>
      </group>

      {/* BUKU HARDCOVER ATAS (Sage Pastel, miring berlawanan alami) */}
      <group position={[-0.06, 0.25, 0.04]} rotation={[0, -0.14, 0]}>
        <RoundedBox args={[1.22, 0.04, 0.84]} radius={0.014} smoothness={2} position={[0, 0.02, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#87a6a1" roughness={0.78} />
          <Outlines thickness={1.5} color="#4a3a37" />
        </RoundedBox>
        <mesh position={[0.02, 0.105, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.14, 0.135, 0.78]} />
          <meshStandardMaterial color="#fffdf8" roughness={0.92} />
        </mesh>
        <RoundedBox args={[1.22, 0.04, 0.84]} radius={0.014} smoothness={2} position={[0, 0.19, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#92b2ad" roughness={0.78} />
          <Outlines thickness={1.5} color="#4a3a37" />
        </RoundedBox>
        <mesh position={[-0.59, 0.105, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.105, 0.105, 0.84, 14, 1, false, Math.PI, Math.PI]} />
          <meshStandardMaterial color="#7a9893" roughness={0.75} />
          <Outlines thickness={1.5} color="#4a3a37" />
        </mesh>
      </group>

      {/* LAMPU MEJA KLASIK MINI DI SAMPING TUMPUKAN BUKU */}
      <group position={[0.98, 0, -0.32]}>
        {/* Alas bundar berundak (LatheGeometry) */}
        <mesh geometry={lampBaseGeo} castShadow receiveShadow>
          <meshStandardMaterial color="#dfbf89" roughness={0.45} metalness={0.28} />
          <Outlines thickness={1.5} color="#4a3a37" />
        </mesh>

        {/* Tiang penyangga ramping melengkung logam emas lembut */}
        <mesh geometry={lampArmGeo} castShadow>
          <meshStandardMaterial color="#d8b578" roughness={0.38} metalness={0.35} />
          <Outlines thickness={1.5} color="#4a3a37" />
        </mesh>

        {/* Engsel bulat kecil di puncak tiang */}
        <mesh position={[0.04, 1.12, 0.02]} castShadow>
          <sphereGeometry args={[0.048, 12, 12]} />
          <meshStandardMaterial color="#e6c373" roughness={0.35} metalness={0.4} />
        </mesh>

        {/* Kap lampu kain krem hangat (LatheGeometry) */}
        <group position={[0.24, 0.72, 0.08]} rotation={[0.12, 0, -0.22]}>
          <mesh geometry={lampShadeGeo} castShadow receiveShadow>
            <meshStandardMaterial
              color="#fff5e0"
              emissive="#ffdc9c"
              emissiveIntensity={0.42}
              roughness={0.85}
              side={THREE.DoubleSide}
            />
            <Outlines thickness={1.5} color="#4a3a37" />
          </mesh>
          {/* Bohlam lembut di dalam kap */}
          <mesh position={[0, 0.16, 0]}>
            <sphereGeometry args={[0.085, 12, 12]} />
            <meshBasicMaterial color="#fffbe6" />
          </mesh>
          {/* Cahaya hangat lembut menyinari area buku */}
          <pointLight
            position={[0, 0.06, 0]}
            color="#ffdfb0"
            intensity={1.35}
            distance={4.2}
            decay={2}
          />
        </group>
      </group>
    </group>
  );
};

/**
 * 2. SUDUT KANAN BELAKANG MEJA — SET CANGKIR KERAMIK (LatheGeometry + TubeGeometry)
 *    & TEMPAT PENSIL KAYU DENGAN 3 PENSIL SKETSA DETAIL
 */
const TeacupAndPencilHolder: React.FC = () => {
  const steamRefs = useRef<Array<THREE.Mesh | null>>([]);
  const woodTexture = useMemo(() => createWoodTexture(), []);

  // Profil Piring Tatakan (Saucer) mulus dengan LatheGeometry
  const saucerGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.28, 0.0),
      new THREE.Vector2(0.42, 0.04),
      new THREE.Vector2(0.5, 0.085),
      new THREE.Vector2(0.48, 0.095),
      new THREE.Vector2(0.36, 0.055),
      new THREE.Vector2(0.2, 0.032),
      new THREE.Vector2(0.0, 0.032),
    ];
    return new THREE.LatheGeometry(pts, 28);
  }, []);

  // Profil Cangkir Keramik mulus dengan bibir sedikit melebar (LatheGeometry)
  const cupGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.032),
      new THREE.Vector2(0.18, 0.032),
      new THREE.Vector2(0.22, 0.09),
      new THREE.Vector2(0.28, 0.24),
      new THREE.Vector2(0.31, 0.42),
      new THREE.Vector2(0.33, 0.47),
      new THREE.Vector2(0.3, 0.47),
      new THREE.Vector2(0.275, 0.41),
      new THREE.Vector2(0.23, 0.14),
      new THREE.Vector2(0.0, 0.08),
    ];
    return new THREE.LatheGeometry(pts, 28);
  }, []);

  // Gagang Cangkir melengkung organik (TubeGeometry)
  const handleGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.27, 0.39, 0),
      new THREE.Vector3(0.45, 0.37, 0),
      new THREE.Vector3(0.46, 0.21, 0),
      new THREE.Vector3(0.24, 0.15, 0),
    ]);
    return new THREE.TubeGeometry(curve, 18, 0.028, 8, false);
  }, []);

  const steamSeeds = useMemo(
    () => [
      { offset: 0, x: -0.04, z: 0.02, speed: 0.34 },
      { offset: 0.25, x: 0.05, z: -0.03, speed: 0.3 },
      { offset: 0.5, x: 0.0, z: 0.04, speed: 0.36 },
      { offset: 0.75, x: -0.03, z: -0.04, speed: 0.32 },
    ],
    []
  );

  useEffect(() => {
    return () => {
      woodTexture.dispose();
      saucerGeo.dispose();
      cupGeo.dispose();
      handleGeo.dispose();
    };
  }, [woodTexture, saucerGeo, cupGeo, handleGeo]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    steamSeeds.forEach((seed, idx) => {
      const mesh = steamRefs.current[idx];
      if (!mesh) return;
      const cycle = (t * seed.speed + seed.offset) % 1;
      mesh.position.y = 0.54 + cycle * 0.95;
      mesh.position.x = seed.x + Math.sin(t * 1.8 + idx * 1.7) * 0.07 * cycle;
      mesh.position.z = seed.z + Math.cos(t * 1.4 + idx) * 0.05 * cycle;
      const s = 0.55 + cycle * 0.9;
      mesh.scale.set(s, s * 1.2, s);
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.opacity = Math.sin(cycle * Math.PI) * 0.28;
    });
  });

  const pencils = [
    {
      pos: [-0.08, 0.44, 0.04] as [number, number, number],
      rot: [0.14, 0.2, 0.22] as [number, number, number],
      body: '#e28b8b',
      tip: '#a63e3e',
    },
    {
      pos: [0.07, 0.48, -0.04] as [number, number, number],
      rot: [-0.12, 0.4, -0.18] as [number, number, number],
      body: '#e6c473',
      tip: '#3b3330',
    },
    {
      pos: [0.02, 0.41, 0.07] as [number, number, number],
      rot: [0.22, -0.3, -0.08] as [number, number, number],
      body: '#7da8a5',
      tip: '#2f5d5a',
    },
  ];

  return (
    <group position={[3.35, -0.68, -0.78]}>
      {/* SET CANGKIR KERAMIK & PIRING TATAKAN (LatheGeometry + TubeGeometry) */}
      <group>
        <mesh geometry={saucerGeo} castShadow receiveShadow>
          <meshStandardMaterial color="#fff9f0" roughness={0.34} />
          <Outlines thickness={1.5} color="#4a3a37" />
        </mesh>

        <mesh geometry={cupGeo} castShadow receiveShadow>
          <meshStandardMaterial color="#fffdf9" roughness={0.28} />
          <Outlines thickness={1.5} color="#4a3a37" />
        </mesh>

        <mesh geometry={handleGeo} castShadow>
          <meshStandardMaterial color="#fffdf9" roughness={0.28} />
          <Outlines thickness={1.5} color="#4a3a37" />
        </mesh>

        {/* Cairan teh / cokelat hangat di dalam cangkir */}
        <mesh position={[0, 0.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.265, 22]} />
          <meshStandardMaterial color="#bf7d47" roughness={0.22} />
        </mesh>

        {/* Uap panas tipis melayang naik */}
        {steamSeeds.map((_, idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              steamRefs.current[idx] = el;
            }}
            position={[0, 0.56, 0]}
          >
            <sphereGeometry args={[0.085, 10, 10]} />
            <meshStandardMaterial
              color="#fffdf8"
              transparent
              opacity={0.2}
              depthWrite={false}
              roughness={1}
            />
          </mesh>
        ))}
      </group>

      {/* TEMPAT PENSIL KAYU DETAIL + 3 PENSIL SKETSA HEKSAGONAL */}
      <group position={[-0.95, 0, -0.3]}>
        {/* Wadah silinder kayu dengan Outlines sketsa */}
        <mesh position={[0, 0.27, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.24, 0.22, 0.54, 18]} />
          <meshStandardMaterial map={woodTexture} color="#d9b28a" roughness={0.8} />
          <Outlines thickness={1.5} color="#4a3a37" />
        </mesh>
        {/* Bagian dalam wadah sedikit gelap */}
        <mesh position={[0, 0.535, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.21, 16]} />
          <meshStandardMaterial color="#6e523d" roughness={0.95} />
        </mesh>

        {/* 3 Batang Pensil Sketsa Lengkap (Badan Heksagonal + Kerucut Rautan + Ujung Grafit + Ring Logam + Penghapus) */}
        {pencils.map((p, idx) => (
          <group key={idx} position={p.pos} rotation={p.rot}>
            {/* Badan pensil heksagonal (6 sisi) */}
            <mesh castShadow>
              <cylinderGeometry args={[0.032, 0.032, 0.82, 6]} />
              <meshStandardMaterial color={p.body} roughness={0.65} />
              <Outlines thickness={1.3} color="#4a3a37" />
            </mesh>
            {/* Kerucut kayu rautan (di ujung atas agar tampak dari atas gelas) */}
            <mesh position={[0, 0.47, 0]} castShadow>
              <coneGeometry args={[0.032, 0.12, 6]} />
              <meshStandardMaterial color="#efd4b2" roughness={0.82} />
            </mesh>
            {/* Ujung grafit / tinta berwarna */}
            <mesh position={[0, 0.535, 0]}>
              <coneGeometry args={[0.012, 0.04, 6]} />
              <meshStandardMaterial color={p.tip} roughness={0.5} />
            </mesh>
            {/* Ring logam ferrule di pangkal atas (atau bawah — kita pasang pensil #2 terbalik agar penghapusnya juga terlihat lucu!) */}
            {idx === 1 && (
              <>
                <mesh position={[0, 0.43, 0]}>
                  <cylinderGeometry args={[0.034, 0.034, 0.06, 10]} />
                  <meshStandardMaterial color="#dec48a" roughness={0.35} metalness={0.45} />
                </mesh>
                <mesh position={[0, 0.49, 0]}>
                  <cylinderGeometry args={[0.032, 0.032, 0.07, 10]} />
                  <meshStandardMaterial color="#f4a8b0" roughness={0.75} />
                </mesh>
              </>
            )}
          </group>
        ))}
      </group>
    </group>
  );
};

/**
 * Latar Ruang Kamar & Meja Kayu 3D Detail (z-0, pointer-events-none):
 * - Tanpa vas bunga / pot tanaman
 * - Properti meja detail dengan <Outlines> sketsa & <ContactShadows>
 */
export const Stage3Room3D: React.FC = () => {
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
        camera={{ position: [0, 2.4, 6.2], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#f9f1e4']} />
        <fog attach="fog" args={['#f9f1e4', 9.5, 17]} />

        <ambientLight intensity={0.92} color="#fff3e4" />
        <hemisphereLight args={['#fff9ef', '#d9b99b', 0.52]} />
        <directionalLight
          position={[5.4, 5.8, 2.8]}
          intensity={1.6}
          color="#ffe2ba"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={1}
          shadow-camera-far={18}
          shadow-camera-left={-6}
          shadow-camera-right={6}
          shadow-camera-top={5}
          shadow-camera-bottom={-3}
          shadow-bias={-0.0005}
        />

        <ScenePrewarmer />
        <ParallaxCameraRig mouseRef={mouseRef} />

        {/* Arsitektur Kamar, Meja Kayu & 3 Set Properti Detail (0 vas bunga!) */}
        <RoomWallAndWindow />
        <WoodenDesk />
        <HardcoverBooksAndLamp />
        <TeacupAndPencilHolder />

        {/* ContactShadows halus di permukaan meja (di-bake sekali saja saat mount untuk 60fps stabil) */}
        <ContactShadows
          position={[0, -0.675, 0.1]}
          frames={1}
          resolution={512}
          opacity={0.32}
          scale={11}
          blur={2.1}
          far={3.0}
          color="#5c3f2b"
        />

        {/* Debu Cahaya Emas-Putih Tipis di Sorotan Jendela Sore */}
        <Sparkles
          count={38}
          scale={[5.0, 3.6, 3.0]}
          position={[1.3, 1.35, -0.35]}
          size={2.6}
          speed={0.32}
          opacity={0.68}
          color="#fff0bc"
        />
      </Canvas>
    </div>
  );
};
