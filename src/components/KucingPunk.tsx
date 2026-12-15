import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { playMeow } from '../utils/soundEffects';

export type CatPose = 'front' | 'back' | 'lookRight';
export type CatMood = 'happy' | 'curious' | 'excited' | 'warm' | 'alert';
type CatBehavior = 'walk' | 'sit' | 'stretch' | 'hop' | 'lookAround';

interface KucingPunkProps {
  message?: string;
  pose?: CatPose;
  mood?: CatMood;
  size?: 'sm' | 'md' | 'lg';
  walkIn?: boolean;
  isRunning?: boolean;
  forceWalk?: boolean;
  lookUp?: boolean;
  braceWind?: boolean;
  patrol?: boolean;
  patrolRange?: number;
  onBubbleClick?: () => void;
  bubbleHint?: string;
  bubblePosition?: 'top' | 'left' | 'right';
  className?: string;
  soundEnabled?: boolean;
}

interface Vec2 {
  x: number;
  y: number;
}

const LOGICAL_W = 260;
const LOGICAL_H = 216;
const GROUND_Y = 192;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * 2-Bone Inverse Kinematics sederhana untuk mendapatkan titik sendi lutut/siku
 * agar kurva Bezier kaki melengkung alami dan telapak menapak presisi di lantai.
 */
function solve2BoneIK(
  origin: Vec2,
  target: Vec2,
  l1: number,
  l2: number,
  bendSign: 1 | -1
): Vec2 {
  const dx = target.x - origin.x;
  const dy = target.y - origin.y;
  const dist = clamp(Math.hypot(dx, dy), 6, l1 + l2 - 0.5);

  const cosAngle = clamp(
    (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist),
    -1,
    1
  );
  const baseAngle = Math.atan2(dy, dx);
  const jointAngle = baseAngle + bendSign * Math.acos(cosAngle);

  return {
    x: origin.x + Math.cos(jointAngle) * l1,
    y: origin.y + Math.sin(jointAngle) * l1,
  };
}

/**
 * Menggambar satu kaki sebagai KURVA BEZIER KONTINU (tanpa sambungan patah)
 * dari titik pangkal melewati lutut/siku IK hingga telapak bulat lembut.
 */
function drawBezierLeg(
  ctx: CanvasRenderingContext2D,
  origin: Vec2,
  target: Vec2,
  bendSign: 1 | -1,
  isFar: boolean,
  l1 = 25,
  l2 = 25
): void {
  const joint = solve2BoneIK(origin, target, l1, l2, bendSign);
  const fillColor = isFar ? '#141318' : '#1e1d24';
  const outlineColor = '#0c0b0e';

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Outline sketsa lembut
  ctx.beginPath();
  ctx.moveTo(origin.x, origin.y);
  ctx.quadraticCurveTo(joint.x, joint.y, target.x, target.y);
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = isFar ? 14.5 : 15.5;
  ctx.stroke();

  // Isi bulu hitam pekat kontinu
  ctx.beginPath();
  ctx.moveTo(origin.x, origin.y);
  ctx.quadraticCurveTo(joint.x, joint.y, target.x, target.y);
  ctx.strokeStyle = fillColor;
  ctx.lineWidth = isFar ? 10.6 : 11.6;
  ctx.stroke();

  // Telapak bulat mungil di ujung kaki
  ctx.beginPath();
  ctx.ellipse(target.x + 4.5, target.y + 0.5, 7.6, 4.8, 0, 0, Math.PI * 2);
  ctx.fillStyle = fillColor;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = outlineColor;
  ctx.stroke();

  // Garis jari mungil pada kaki sisi dekat
  if (!isFar) {
    ctx.beginPath();
    ctx.moveTo(target.x + 5.5, target.y + 3.8);
    ctx.lineTo(target.x + 5.5, target.y + 0.8);
    ctx.moveTo(target.x + 9, target.y + 3.2);
    ctx.lineTo(target.x + 9, target.y + 0.8);
    ctx.strokeStyle = '#514c5e';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Menggambar ekor hitam panjang dari 6 titik simpul gelombang sinus (flowing chain).
 */
function drawFlowingTail(
  ctx: CanvasRenderingContext2D,
  base: Vec2,
  time: number,
  behavior: CatBehavior,
  isBackPose: boolean
): void {
  const nodes: Vec2[] = [];
  const count = 6;

  const freq =
    behavior === 'walk' ? 4.4 : behavior === 'sit' ? 2.4 : 3.0;
  const amp =
    behavior === 'walk'
      ? 11
      : behavior === 'sit'
        ? 14
        : behavior === 'stretch'
          ? 7
          : 9;

  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const wave = Math.sin(time * freq - i * 0.72) * amp * t;

    if (isBackPose) {
      nodes.push({
        x: base.x + t * 44 + wave * 0.75,
        y: base.y - Math.pow(t, 1.15) * 68 + Math.cos(time * freq - i * 0.6) * 4 * t,
      });
    } else if (behavior === 'stretch') {
      // Ekor menjulang tinggi ke atas saat menggeliat
      nodes.push({
        x: base.x - t * 22 + wave * 0.85,
        y: base.y - t * 76,
      });
    } else if (behavior === 'sit') {
      // Ekor melengkung santai di samping/belakang saat duduk
      nodes.push({
        x: base.x - t * 42 + wave * 0.9,
        y: base.y - Math.sin(t * Math.PI * 0.75) * 46 + wave * 0.3,
      });
    } else {
      // Ekor melengkung ceria ke atas saat berjalan/berdiri
      nodes.push({
        x: base.x - t * 38 + wave * 0.65,
        y: base.y - Math.pow(t, 1.05) * 64 + Math.sin(t * Math.PI) * -6,
      });
    }
  }

  const traceChain = () => {
    ctx.beginPath();
    ctx.moveTo(nodes[0].x, nodes[0].y);
    for (let i = 1; i < nodes.length - 1; i++) {
      const midX = (nodes[i].x + nodes[i + 1].x) * 0.5;
      const midY = (nodes[i].y + nodes[i + 1].y) * 0.5;
      ctx.quadraticCurveTo(nodes[i].x, nodes[i].y, midX, midY);
    }
    const last = nodes[nodes.length - 1];
    ctx.lineTo(last.x, last.y);
  };

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  traceChain();
  ctx.strokeStyle = '#0c0b0e';
  ctx.lineWidth = 12.5;
  ctx.stroke();

  traceChain();
  ctx.strokeStyle = '#1d1c22';
  ctx.lineWidth = 9.2;
  ctx.stroke();
  ctx.restore();
}

/**
 * Menggambar cincin Halo Emas-Putih melayang dengan pendaran cahaya hangat (shadowBlur).
 */
function drawHalo(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  time: number
): void {
  const floatY = Math.sin(time * 2.2) * 4.5;
  const tilt = Math.sin(time * 1.6) * 0.06;

  ctx.save();
  ctx.translate(cx, cy + floatY);
  ctx.rotate(tilt);

  // Pendaran cahaya emas hangat
  ctx.save();
  ctx.shadowColor = 'rgba(250, 218, 120, 0.9)';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.ellipse(0, 0, 31, 9, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(250, 227, 146, 0.75)';
  ctx.lineWidth = 6.5;
  ctx.stroke();
  ctx.restore();

  // Cincin inti putih-emas
  ctx.beginPath();
  ctx.ellipse(0, 0, 31, 9, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#fffbe6';
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Aksen garis sketsa emas
  ctx.save();
  ctx.setLineDash([6, 3.5]);
  ctx.beginPath();
  ctx.ellipse(0, 0, 31, 9, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#e5b649';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // Bintang kilau kecil di tepi halo
  const sparkleScale = 0.78 + 0.32 * Math.sin(time * 3.1);
  ctx.save();
  ctx.translate(36, -2);
  ctx.scale(sparkleScale, sparkleScale);
  ctx.beginPath();
  ctx.moveTo(0, -6.5);
  ctx.lineTo(1.8, -1.8);
  ctx.lineTo(6.5, 0);
  ctx.lineTo(1.8, 1.8);
  ctx.lineTo(0, 6.5);
  ctx.lineTo(-1.8, 1.8);
  ctx.lineTo(-6.5, 0);
  ctx.lineTo(-1.8, -1.8);
  ctx.closePath();
  ctx.fillStyle = '#f8d76e';
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

export const KucingPunk: React.FC<KucingPunkProps> = ({
  message,
  pose = 'front',
  mood = 'happy',
  size = 'md',
  walkIn = false,
  isRunning = false,
  forceWalk = false,
  lookUp = false,
  braceWind = false,
  patrol = true,
  patrolRange,
  onBubbleClick,
  bubbleHint,
  bubblePosition = 'top',
  className = '',
  soundEnabled = true,
}) => {
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageWrapperRef = useRef<HTMLDivElement | null>(null);
  const lastMessageRef = useRef<string | undefined>(undefined);

  const effectiveRange =
    patrolRange ?? (size === 'sm' ? 28 : size === 'lg' ? 68 : 48);

  // Ref konfigurasi live agar loop 60fps tidak pernah restart saat props berubah
  const configRef = useRef({
    pose,
    mood,
    patrol,
    isRunning,
    forceWalk,
    lookUp,
    braceWind,
    effectiveRange,
    isTyping: false,
  });
  configRef.current.pose = pose;
  configRef.current.mood = mood;
  configRef.current.patrol = patrol;
  configRef.current.isRunning = isRunning;
  configRef.current.forceWalk = forceWalk;
  configRef.current.lookUp = lookUp;
  configRef.current.braceWind = braceWind;
  configRef.current.effectiveRange = effectiveRange;
  configRef.current.isTyping = isTyping;

  // Ref pemicu lompatan ceria saat dialog baru / klik bubble
  const triggerHopRef = useRef<(() => void) | null>(null);

  // Typewriter & pemutaran audio asli /assets/meow.mp3
  useEffect(() => {
    if (!message) {
      setDisplayedText('');
      setIsTyping(false);
      return;
    }

    if (lastMessageRef.current !== message) {
      lastMessageRef.current = message;
      if (soundEnabled) {
        playMeow();
      }
      if (pose === 'front') {
        triggerHopRef.current?.();
      }
    }

    setDisplayedText('');
    setIsTyping(true);

    let index = 0;
    const speedMs = 24;
    const timer = window.setInterval(() => {
      index += 1;
      setDisplayedText(message.slice(0, index));
      if (index >= message.length) {
        window.clearInterval(timer);
        setIsTyping(false);
      }
    }, speedMs);

    return () => window.clearInterval(timer);
  }, [message, soundEnabled, pose]);

  // Loop 60fps HTML5 Canvas 2D + Procedural Bezier Rigging & Autonomous State Machine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(LOGICAL_W * dpr);
    canvas.height = Math.round(LOGICAL_H * dpr);

    // State internal animasi kontinu (tanpa memicu React re-render)
    const state = {
      time: 0,
      behavior: (walkIn ? 'walk' : 'sit') as CatBehavior,
      behaviorTimer: walkIn ? 1.25 : 1.6,
      lastStationary: 'sit' as CatBehavior,

      // Patroli horizontal mulus + arah hadap dengan squash-stretch turnaround
      patrolX: walkIn ? -110 : 0,
      targetX: 0,
      patrolVel: 0,
      facingTarget: 1 as 1 | -1,
      facingScaleX: 1,

      // Siklus langkah & lompatan
      walkPhase: 0,
      hopProgress: 1, // < 1 artinya sedang melompat

      // Interpolasi postur tulang belakang (hip & chest)
      hipX: 92,
      hipY: GROUND_Y - 50,
      chestX: 152,
      chestY: GROUND_Y - 52,
      headTilt: 0,
      bodySquashY: 1,
      bodyStretchX: 1,

      // Kedipan mata & kedutan telinga natural
      blinkTimer: 2.2,
      blinkValue: 1,
      earTwitchL: 0,
      earTwitchR: 0,
      earTimerL: 2.8,
      earTimerR: 4.1,
    };

    const triggerHop = () => {
      state.behavior = 'hop';
      state.hopProgress = 0;
      state.behaviorTimer = 0.85;
    };
    triggerHopRef.current = triggerHop;

    const pickNextBehavior = () => {
      const cfg = configRef.current;
      if (cfg.pose === 'back') {
        state.behavior = 'sit';
        state.behaviorTimer = 2.0;
        return;
      }
      if (cfg.pose === 'lookRight') {
        state.behavior = 'lookAround';
        state.facingTarget = 1;
        state.behaviorTimer = 1.6;
        return;
      }
      if (cfg.isTyping) {
        state.behavior = cfg.mood === 'curious' ? 'lookAround' : 'sit';
        state.behaviorTimer = 1.2;
        return;
      }

      const pool: CatBehavior[] = cfg.patrol
        ? ['walk', 'walk', 'sit', 'lookAround', 'stretch', 'hop', 'walk', 'sit']
        : ['sit', 'lookAround', 'stretch', 'hop', 'sit', 'lookAround'];

      let next = pool[Math.floor(Math.random() * pool.length)];
      if (next === state.lastStationary && next !== 'walk') {
        next = cfg.patrol ? 'walk' : 'lookAround';
      }

      state.behavior = next;
      if (next !== 'walk') {
        state.lastStationary = next;
      }

      if (next === 'walk') {
        const range = cfg.effectiveRange;
        let dir: 1 | -1 = state.facingTarget;
        if (state.patrolX >= range * 0.5) {
          dir = -1;
        } else if (state.patrolX <= -range * 0.5) {
          dir = 1;
        } else {
          dir = Math.random() > 0.45 ? (-state.facingTarget as 1 | -1) : state.facingTarget;
        }
        state.facingTarget = dir;
        state.targetX = dir * range * (0.55 + Math.random() * 0.45);
        state.behaviorTimer = 2.1 + Math.random() * 1.1;
      } else if (next === 'sit') {
        state.behaviorTimer = 2.4 + Math.random() * 1.3;
      } else if (next === 'stretch') {
        state.behaviorTimer = 2.2;
      } else if (next === 'hop') {
        state.hopProgress = 0;
        state.behaviorTimer = 0.85;
      } else {
        // lookAround
        state.behaviorTimer = 2.3;
      }
    };

    let rafId = 0;
    let lastTimestamp = performance.now();

    const renderFrame = (now: number) => {
      if (document.hidden) {
        lastTimestamp = now;
        rafId = window.requestAnimationFrame(renderFrame);
        return;
      }

      const dt = Math.min((now - lastTimestamp) / 1000, 0.05);
      lastTimestamp = now;
      state.time += dt;

      const cfg = configRef.current;
      const smooth = (speed: number) => 1 - Math.exp(-speed * dt);

      // Update timer state machine
      if (cfg.isRunning || cfg.forceWalk) {
        state.behavior = 'walk';
        state.facingTarget = 1;
        state.facingScaleX = 1;
        state.patrolX = 0;
        state.targetX = 0;
        state.patrolVel = 0;
        state.walkPhase += dt * (cfg.isRunning ? 16.5 : 9.2);
        state.behaviorTimer = 0.6;
      } else if (cfg.braceWind) {
        // Pose menahan angin: menghadap kiri ke arah kotak, badan merunduk & condong melawan hembusan
        state.behavior = 'lookAround';
        state.facingTarget = -1;
        state.patrolX = 0;
        state.targetX = 0;
        state.patrolVel = 0;
        state.behaviorTimer = 0.6;
      } else if (cfg.lookUp) {
        // Pose mendongak ke atas melihat bayangan benda jatuh
        state.behavior = 'lookAround';
        state.facingTarget = 1;
        state.patrolX = 0;
        state.targetX = 0;
        state.patrolVel = 0;
        state.behaviorTimer = 0.6;
      } else if (cfg.pose === 'back') {
        state.behavior = 'sit';
      } else if (cfg.pose === 'lookRight') {
        state.facingTarget = 1;
        if (state.behavior === 'walk') {
          state.behavior = 'lookAround';
        }
      } else {
        state.behaviorTimer -= dt;
        if (state.behaviorTimer <= 0) {
          pickNextBehavior();
        }
      }

      // Gerakan patroli horizontal dengan akselerasi/deselerasi halus
      if (cfg.isRunning || cfg.forceWalk || cfg.lookUp || cfg.braceWind) {
        // Posisi X dikendalikan oleh wrapper panggung luar selama adegan khusus
        state.patrolX = 0;
      } else if (state.behavior === 'walk' && cfg.pose === 'front' && cfg.patrol) {
        const diff = state.targetX - state.patrolX;
        const desiredVel = clamp(diff * 2.2, -52, 52);
        state.patrolVel = lerp(state.patrolVel, desiredVel, smooth(6));
        state.patrolX += state.patrolVel * dt;

        const speedRatio = clamp(Math.abs(state.patrolVel) / 42, 0.25, 1.3);
        state.walkPhase += dt * 7.8 * speedRatio;

        if (Math.abs(diff) < 3 && state.behaviorTimer < 1.5) {
          state.behaviorTimer = 0;
        }
      } else {
        state.patrolVel = lerp(state.patrolVel, 0, smooth(8));
        state.patrolX += state.patrolVel * dt;
      }

      // Transisi berbalik arah dengan squash-stretch lembut (tanpa membalik bubble)
      const prevFacing = state.facingScaleX;
      state.facingScaleX = lerp(
        state.facingScaleX,
        cfg.pose === 'back' ? 1 : state.facingTarget,
        smooth(9.5)
      );
      const turningFactor = Math.abs(state.facingScaleX - prevFacing) * 4.5;

      // Update animasi hop (squash -> udara -> mendarat)
      let jumpOffsetY = 0;
      let targetSquashY = 1 + turningFactor * 0.12;
      let targetStretchX = 1 - turningFactor * 0.08;

      if (state.hopProgress < 1) {
        state.hopProgress = Math.min(1, state.hopProgress + dt / 0.68);
        const p = state.hopProgress;
        if (p < 0.18) {
          const c = p / 0.18;
          jumpOffsetY = c * 5;
          targetSquashY = 1 - c * 0.11;
          targetStretchX = 1 + c * 0.09;
        } else if (p < 0.82) {
          const air = (p - 0.18) / 0.64;
          jumpOffsetY = -Math.sin(air * Math.PI) * 34;
          targetSquashY = 1 + Math.sin(air * Math.PI) * 0.08;
          targetStretchX = 1 - Math.sin(air * Math.PI) * 0.06;
        } else {
          const land = (p - 0.82) / 0.18;
          jumpOffsetY = (1 - land) * 4;
          targetSquashY = 1 - Math.sin(land * Math.PI) * 0.09;
          targetStretchX = 1 + Math.sin(land * Math.PI) * 0.08;
        }
      }

      state.bodySquashY = lerp(state.bodySquashY, targetSquashY, smooth(16));
      state.bodyStretchX = lerp(state.bodyStretchX, targetStretchX, smooth(16));

      // Update kedipan mata natural
      state.blinkTimer -= dt;
      if (state.blinkTimer <= 0) {
        state.blinkTimer = 2.6 + Math.random() * 2.8;
      }
      const blinkOpen =
        state.blinkTimer < 0.14
          ? Math.abs(state.blinkTimer - 0.07) / 0.07
          : 1;
      state.blinkValue = lerp(state.blinkValue, clamp(blinkOpen, 0.08, 1), smooth(28));

      // Update kedutan telinga independen
      state.earTimerL -= dt;
      if (state.earTimerL <= 0) {
        state.earTwitchL = -0.22;
        state.earTimerL = 3.2 + Math.random() * 3.0;
      }
      state.earTwitchL = lerp(state.earTwitchL, 0, smooth(11));

      state.earTimerR -= dt;
      if (state.earTimerR <= 0) {
        state.earTwitchR = 0.22;
        state.earTimerR = 3.8 + Math.random() * 3.2;
      }
      state.earTwitchR = lerp(state.earTwitchR, 0, smooth(11));

      // Target koordinat pinggul & dada sesuai perilaku
      const breathe = Math.sin(state.time * 2.4) * 2.2;
      let targetHipX = 92;
      let targetHipY = GROUND_Y - 50 + breathe;
      let targetChestX = 152;
      let targetChestY = GROUND_Y - 52 + breathe;
      let targetHeadTilt = Math.sin(state.time * 1.4) * 0.03;

      if (cfg.braceWind) {
        // Condong merunduk melawan terpaan angin dari kotak
        const windJitter = Math.sin(state.time * 28) * 1.4;
        targetHipX = 88;
        targetHipY = GROUND_Y - 40 + windJitter;
        targetChestX = 154;
        targetChestY = GROUND_Y - 36 - windJitter * 0.5;
        targetHeadTilt = 0.14 + Math.sin(state.time * 22) * 0.04;
      } else if (cfg.lookUp) {
        // Mendongak ke atas melihat benda jatuh
        targetHipX = 96;
        targetHipY = GROUND_Y - 46 + breathe * 0.5;
        targetChestX = 150;
        targetChestY = GROUND_Y - 56 + breathe * 0.5;
        targetHeadTilt = -0.34;
      } else if (state.behavior === 'walk') {
        const bob = Math.abs(Math.sin(state.walkPhase)) * -4.2;
        targetHipY = GROUND_Y - 50 + bob;
        targetChestY = GROUND_Y - 52 + bob * 0.85;
        targetHeadTilt = Math.sin(state.walkPhase) * 0.05;
      } else if (state.behavior === 'sit') {
        targetHipX = 102;
        targetHipY = GROUND_Y - 24 + breathe * 0.5;
        targetChestX = 148;
        targetChestY = GROUND_Y - 62 + breathe * 0.8;
        targetHeadTilt = Math.sin(state.time * 1.2) * 0.04;
      } else if (state.behavior === 'stretch') {
        targetHipX = 86;
        targetHipY = GROUND_Y - 62;
        targetChestX = 156;
        targetChestY = GROUND_Y - 26;
        targetHeadTilt = -0.18;
      } else if (state.behavior === 'lookAround') {
        targetHipX = 96;
        targetHipY = GROUND_Y - 48 + breathe;
        targetChestX = 152;
        targetChestY = GROUND_Y - 52 + breathe;
        targetHeadTilt =
          cfg.pose === 'lookRight'
            ? 0.08 + Math.sin(state.time * 3.5) * 0.04
            : Math.sin(state.time * 2.3) * 0.22;
      }

      state.hipX = lerp(state.hipX, targetHipX, smooth(7.5));
      state.hipY = lerp(state.hipY, targetHipY, smooth(7.5));
      state.chestX = lerp(state.chestX, targetChestX, smooth(7.5));
      state.chestY = lerp(state.chestY, targetChestY, smooth(7.5));
      state.headTilt = lerp(state.headTilt, targetHeadTilt, smooth(8.5));

      // Terapkan posisi horizontal panggung langsung ke DOM (60fps, 0 re-render)
      if (stageWrapperRef.current) {
        stageWrapperRef.current.style.transform = `translate3d(${state.patrolX.toFixed(2)}px, 0, 0)`;
      }

      // ======================================================================
      // RENDER CANVAS 2D
      // ======================================================================
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

      const centerX = LOGICAL_W * 0.5;

      // Bayangan lantai lembut (mengecil saat melompat)
      const shadowScale = clamp(1 + jumpOffsetY / 75, 0.55, 1.12);
      const shadowRx =
        (cfg.pose === 'back' ? 48 : state.behavior === 'sit' ? 52 : 66) *
        shadowScale;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(centerX, GROUND_Y + 4, shadowRx, 8.5 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(59, 47, 47, ${(0.14 * shadowScale).toFixed(3)})`;
      ctx.fill();
      ctx.restore();

      if (cfg.pose === 'back') {
        // ====================================================================
        // POSE BELAKANG (Tahap 4 memandangi Polaroid)
        // ====================================================================
        const cx = centerX;
        const bodyY = GROUND_Y - 46 + breathe;

        drawHalo(ctx, cx, bodyY - 108, state.time);
        drawFlowingTail(
          ctx,
          { x: cx + 8, y: GROUND_Y - 18 },
          state.time,
          'sit',
          true
        );

        // Badan duduk tampak belakang
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx - 34, bodyY - 16);
        ctx.bezierCurveTo(cx - 42, bodyY + 12, cx - 40, GROUND_Y - 6, cx - 24, GROUND_Y - 2);
        ctx.quadraticCurveTo(cx, GROUND_Y + 4, cx + 24, GROUND_Y - 2);
        ctx.bezierCurveTo(cx + 40, GROUND_Y - 6, cx + 42, bodyY + 12, cx + 34, bodyY - 16);
        ctx.quadraticCurveTo(cx, bodyY - 30, cx - 34, bodyY - 16);
        ctx.closePath();
        ctx.fillStyle = '#1e1d24';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#0c0b0e';
        ctx.stroke();

        // Telapak kiri-kanan belakang
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(cx + side * 26, GROUND_Y - 2, 11, 6.2, 0, 0, Math.PI * 2);
          ctx.fillStyle = '#1e1d24';
          ctx.fill();
          ctx.stroke();
        }

        // Kepala & telinga tampak belakang
        ctx.save();
        ctx.translate(cx, bodyY - 44);
        ctx.rotate(Math.sin(state.time * 1.4) * 0.04);

        // Telinga kiri
        ctx.save();
        ctx.translate(-26, -18);
        ctx.rotate(state.earTwitchL);
        ctx.beginPath();
        ctx.moveTo(-8, 12);
        ctx.lineTo(-14, -26);
        ctx.lineTo(14, -6);
        ctx.closePath();
        ctx.fillStyle = '#1e1d24';
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Telinga kanan
        ctx.save();
        ctx.translate(26, -18);
        ctx.rotate(state.earTwitchR);
        ctx.beginPath();
        ctx.moveTo(8, 12);
        ctx.lineTo(14, -26);
        ctx.lineTo(-14, -6);
        ctx.closePath();
        ctx.fillStyle = '#1e1d24';
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Bulatan kepala
        ctx.beginPath();
        ctx.ellipse(0, 0, 38, 33, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#1e1d24';
        ctx.fill();
        ctx.stroke();

        // Garis kilau bulu halus di kepala belakang
        ctx.beginPath();
        ctx.moveTo(-14, -14);
        ctx.quadraticCurveTo(0, -20, 14, -14);
        ctx.strokeStyle = '#363342';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.stroke();

        ctx.restore();
        ctx.restore();
      } else {
        // ====================================================================
        // POSE FULL-BODY 3/4 SIDE VIEW + PROCEDURAL BEZIER LIMBS
        // ====================================================================
        ctx.save();
        // Flip horizontal hanya pada karakter kucing + squash/stretch di lantai
        ctx.translate(centerX, GROUND_Y);
        ctx.scale(
          state.facingScaleX * state.bodyStretchX,
          state.bodySquashY
        );
        ctx.translate(-centerX, -GROUND_Y + jumpOffsetY);

        const hip: Vec2 = { x: state.hipX, y: state.hipY };
        const chest: Vec2 = { x: state.chestX, y: state.chestY };

        // Kalkulasi target telapak kaki untuk 4 kaki (2 depan + 2 belakang)
        const computeFootTarget = (
          isFront: boolean,
          phaseOffset: number,
          xOffset: number
        ): Vec2 => {
          const anchor = isFront ? chest : hip;

          // Saat melompat di udara, kaki sedikit terangkat melengkung manis
          if (state.hopProgress < 0.82 && state.hopProgress > 0.16) {
            const air = Math.sin(((state.hopProgress - 0.16) / 0.66) * Math.PI);
            return {
              x: anchor.x + xOffset + (isFront ? 6 : -8) * air,
              y: GROUND_Y - 12 * air,
            };
          }

          if (state.behavior === 'walk') {
            const p = state.walkPhase + phaseOffset;
            const stride = cfg.isRunning ? 27 : 20;
            const liftAmp = cfg.isRunning ? 18 : 14;
            const lift = Math.sin(p) < 0 ? Math.sin(p) * liftAmp : 0; // Menapak rata di lantai saat sin(p) >= 0!
            const sweep = Math.cos(p) * stride;
            return {
              x: anchor.x + xOffset + sweep,
              y: GROUND_Y + lift,
            };
          }

          if (state.behavior === 'sit') {
            return isFront
              ? { x: chest.x + (xOffset > 0 ? 10 : 2), y: GROUND_Y }
              : { x: hip.x + (xOffset > 0 ? 18 : 10), y: GROUND_Y };
          }

          if (state.behavior === 'stretch') {
            return isFront
              ? { x: chest.x + (xOffset > 0 ? 34 : 24), y: GROUND_Y }
              : { x: hip.x + (xOffset > 0 ? 2 : -8), y: GROUND_Y };
          }

          // lookAround / idle berdiri
          return { x: anchor.x + xOffset, y: GROUND_Y };
        };

        const backFarFoot = computeFootTarget(false, 0, -6);
        const frontFarFoot = computeFootTarget(true, Math.PI, -8);
        const backNearFoot = computeFootTarget(false, Math.PI, 6);
        const frontNearFoot = computeFootTarget(true, 0, 5);

        // 1. Ekor mengalir 6 simpul (di belakang badan)
        drawFlowingTail(
          ctx,
          { x: hip.x - 18, y: hip.y - 6 },
          state.time,
          state.behavior,
          false
        );

        // 2. Kaki sisi jauh (belakang-jauh & depan-jauh)
        drawBezierLeg(
          ctx,
          { x: hip.x - 6, y: hip.y + 4 },
          backFarFoot,
          1,
          true
        );
        drawBezierLeg(
          ctx,
          { x: chest.x - 8, y: chest.y + 4 },
          frontFarFoot,
          -1,
          true
        );

        // 3. Badan penuh hitam pekat (kurva organik mengikuti hip -> chest)
        const midX = (hip.x + chest.x) * 0.5;
        const midY = (hip.y + chest.y) * 0.5;
        const spineAngle = Math.atan2(chest.y - hip.y, chest.x - hip.x);
        const spineLen = Math.hypot(chest.x - hip.x, chest.y - hip.y);

        ctx.save();
        ctx.translate(midX, midY);
        ctx.rotate(spineAngle);

        const bodyRx = Math.max(46, spineLen * 0.5 + 22);
        const bodyRy = state.behavior === 'stretch' ? 23 : 27;

        ctx.beginPath();
        ctx.ellipse(0, 0, bodyRx, bodyRy, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#1e1d24';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#0c0b0e';
        ctx.stroke();
        ctx.restore();

        // 4. Bercak bulu putih bersih berbentuk oval lembut di area leher/dada depan
        ctx.save();
        ctx.translate(chest.x + 8, chest.y - 2);
        ctx.rotate(spineAngle * 0.4 + 0.15);
        ctx.beginPath();
        ctx.ellipse(0, 0, 12.5, 19, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#fffaf2';
        ctx.fill();
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = '#e6ddd0';
        ctx.stroke();
        ctx.restore();

        // 5. Kaki sisi dekat (belakang-dekat & depan-dekat)
        drawBezierLeg(
          ctx,
          { x: hip.x + 6, y: hip.y + 4 },
          backNearFoot,
          1,
          false
        );
        drawBezierLeg(
          ctx,
          { x: chest.x + 4, y: chest.y + 4 },
          frontNearFoot,
          -1,
          false
        );

        // 6. Kepala bulat menggemaskan + Halo + Telinga + Wajah Ekspresif
        const headX = chest.x + 12;
        const headY = chest.y - 44;

        // Halo melayang di atas kepala
        drawHalo(ctx, headX + 2, headY - 56, state.time);

        ctx.save();
        ctx.translate(headX, headY);
        ctx.rotate(state.headTilt);

        const hopEarBoost =
          state.hopProgress < 0.8 ? -0.14 : 0;
        const windEarBack = cfg.braceWind ? -0.46 : 0;

        // Telinga belakang (kiri)
        ctx.save();
        ctx.translate(-22, -20);
        ctx.rotate(state.earTwitchL + hopEarBoost + windEarBack);
        ctx.beginPath();
        ctx.moveTo(-10, 12);
        ctx.lineTo(-14, -26);
        ctx.lineTo(14, -6);
        ctx.closePath();
        ctx.fillStyle = '#1e1d24';
        ctx.fill();
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = '#0c0b0e';
        ctx.lineJoin = 'round';
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-6, 7);
        ctx.lineTo(-9, -16);
        ctx.lineTo(7, -4);
        ctx.closePath();
        ctx.fillStyle = 'rgba(217, 155, 155, 0.58)';
        ctx.fill();
        ctx.restore();

        // Telinga depan (kanan)
        ctx.save();
        ctx.translate(22, -20);
        ctx.rotate(state.earTwitchR - hopEarBoost + windEarBack * 0.85);
        ctx.beginPath();
        ctx.moveTo(10, 12);
        ctx.lineTo(15, -26);
        ctx.lineTo(-13, -6);
        ctx.closePath();
        ctx.fillStyle = '#1e1d24';
        ctx.fill();
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = '#0c0b0e';
        ctx.lineJoin = 'round';
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(6, 7);
        ctx.lineTo(9, -16);
        ctx.lineTo(-6, -4);
        ctx.closePath();
        ctx.fillStyle = 'rgba(217, 155, 155, 0.58)';
        ctx.fill();
        ctx.restore();

        // Bulatan kepala hitam pekat
        ctx.beginPath();
        ctx.ellipse(0, 0, 38, 33, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#1e1d24';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#0c0b0e';
        ctx.stroke();

        // Mata kuning-emas besar ekspresif + kedipan natural
        const isAlert = cfg.mood === 'alert' || cfg.pose === 'lookRight';
        const isSparkly =
          isAlert ||
          cfg.mood === 'excited' ||
          state.behavior === 'lookAround' ||
          state.hopProgress < 1;
        const eyeRadius = isAlert || state.behavior === 'lookAround' ? 10 : 9.2;
        const pupilRadius = isSparkly ? 6.1 : 5.4;
        const pupilShiftX = cfg.pose === 'lookRight' ? 3 : 1.5;
        const pupilShiftY = cfg.lookUp ? -3.4 : 0;

        for (const eyeX of [-12, 18]) {
          ctx.save();
          ctx.translate(eyeX, -2);

          if (cfg.braceWind) {
            // Mata menyipit lucu menahan terpaan angin ("> <")
            ctx.beginPath();
            ctx.moveTo(-6, -4);
            ctx.lineTo(5, 0);
            ctx.lineTo(-6, 4);
            ctx.strokeStyle = '#f5d565';
            ctx.lineWidth = 2.6;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.stroke();
            ctx.restore();
            continue;
          }

          ctx.scale(1, state.blinkValue);

          // Iris emas
          ctx.beginPath();
          ctx.arc(0, 0, eyeRadius, 0, Math.PI * 2);
          ctx.fillStyle = '#f5d565';
          ctx.fill();
          ctx.lineWidth = 1.4;
          ctx.strokeStyle = '#0c0b0e';
          ctx.stroke();

          // Pupil hitam
          ctx.beginPath();
          ctx.arc(pupilShiftX, pupilShiftY, pupilRadius, 0, Math.PI * 2);
          ctx.fillStyle = '#141318';
          ctx.fill();

          // Kilau putih ekspresif
          ctx.beginPath();
          ctx.arc(pupilShiftX + 2.1, pupilShiftY - 3, 2.4, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.fill();

          ctx.beginPath();
          ctx.arc(pupilShiftX - 2.2, pupilShiftY + 2.6, 1.15, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.fill();

          ctx.restore();
        }

        // Pipi merona tipis
        ctx.fillStyle = 'rgba(242, 167, 167, 0.55)';
        ctx.beginPath();
        ctx.ellipse(-24, 8, 5.5, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(29, 8, 5.5, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();

        // Hidung mungil pink
        ctx.beginPath();
        ctx.moveTo(1, 5.5);
        ctx.lineTo(7.5, 5.5);
        ctx.lineTo(4.2, 9.5);
        ctx.closePath();
        ctx.fillStyle = '#f2a7a7';
        ctx.fill();

        // Mulut ":3" atau kaget saat alert
        if (isAlert) {
          ctx.beginPath();
          ctx.ellipse(4.2, 14.5, 3.8, 4.3, 0, 0, Math.PI * 2);
          ctx.fillStyle = '#f2a7a7';
          ctx.fill();
          ctx.lineWidth = 1.4;
          ctx.strokeStyle = '#fffaf2';
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.moveTo(-3.5, 11.5);
          ctx.quadraticCurveTo(0.2, 16.5, 4.2, 11.5);
          ctx.quadraticCurveTo(8.2, 16.5, 12, 11.5);
          ctx.strokeStyle = '#fffaf2';
          ctx.lineWidth = 1.9;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.stroke();
        }

        // Kumis sketsa tipis
        ctx.strokeStyle = '#5c5766';
        ctx.lineWidth = 1.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-31, 3);
        ctx.lineTo(-46, 0);
        ctx.moveTo(-31, 9);
        ctx.lineTo(-45, 10);
        ctx.moveTo(35, 3);
        ctx.lineTo(50, 0);
        ctx.moveTo(35, 9);
        ctx.lineTo(49, 10);
        ctx.stroke();

        // Tanda seru "!" saat pose === 'lookRight' / mood === 'alert'
        if (isAlert) {
          const bangScale = 0.92 + 0.18 * Math.sin(state.time * 6.5);
          ctx.save();
          ctx.translate(45, -28);
          ctx.scale(bangScale, bangScale);
          ctx.font = 'bold 26px "Caveat", cursive, sans-serif';
          ctx.fillStyle = '#d9534f';
          ctx.fillText('!', 0, 0);
          ctx.restore();
        }

        ctx.restore(); // end head
        ctx.restore(); // end full-body flip/squash
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      triggerHopRef.current = null;
    };
  }, [walkIn]);

  const sizeClass =
    size === 'sm'
      ? 'w-30 h-25 sm:w-34 sm:h-28'
      : size === 'lg'
        ? 'w-52 h-44 sm:w-60 sm:h-50'
        : 'w-42 h-35 sm:w-48 sm:h-40';

  const bubblePlacementClass =
    bubblePosition === 'left'
      ? 'bottom-full right-0 mb-3 sm:bottom-3 sm:right-full sm:left-auto sm:translate-x-0 sm:mb-0 sm:mr-3'
      : bubblePosition === 'right'
        ? 'bottom-full left-0 mb-3 sm:bottom-3 sm:left-full sm:translate-x-0 sm:mb-0 sm:ml-3'
        : 'bottom-full left-1/2 -translate-x-1/2 mb-3';

  const handleBubbleTap = () => {
    if (pose === 'front') {
      triggerHopRef.current?.();
    }
    if (isTyping && message) {
      setDisplayedText(message);
      setIsTyping(false);
      return;
    }
    onBubbleClick?.();
  };

  return (
    <div
      className={`relative inline-flex items-end justify-center ${className}`}
    >
      {/* Speech Bubble Sketsa melayang absolut di atas kepala (TIDAK pernah mendorong kucing naik/turun) */}
      <AnimatePresence mode="wait">
        {message && (
          <motion.div
            key={message}
            initial={{ opacity: 0, y: 10, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.92 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={onBubbleClick || isTyping ? handleBubbleTap : undefined}
            className={`absolute ${bubblePlacementClass} z-30 pointer-events-auto w-[285px] sm:w-[335px] max-w-[88vw] bg-[#fffdf8] px-4 py-3 text-center sm:text-left sketch-box-soft ${
              onBubbleClick ? 'cursor-pointer hover:bg-[#fff8ec]' : ''
            }`}
          >
            <div className="flex items-center justify-center sm:justify-start gap-1.5 mb-0.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#9c6b53] bg-[#f8e7d5] px-2 py-0.5 rounded-full">
                🐾 Kucing Punk
              </span>
            </div>
            <p className="text-[15px] sm:text-[16px] leading-snug text-[#3b2f2f] min-h-[2.2em]">
              {displayedText}
              {isTyping && (
                <span className="inline-block w-1.5 h-4 ml-0.5 bg-[#3b2f2f] align-middle animate-pulse" />
              )}
            </p>
            {bubbleHint && !isTyping && (
              <p className="mt-1 text-xs text-[#9c6b53] italic text-right">
                {bubbleHint}
              </p>
            )}

            {/* Ekor Speech Bubble */}
            {bubblePosition === 'top' && (
              <svg
                viewBox="0 0 24 14"
                className="w-6 h-3.5 absolute left-1/2 -translate-x-1/2 -bottom-[12px] pointer-events-none"
              >
                <path
                  d="M2,0 L12,12 L22,0"
                  fill="#fffdf8"
                  stroke="#4a3a37"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <path d="M3,0 L21,0" stroke="#fffdf8" strokeWidth="3" />
              </svg>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Canvas 2D Retina/DPR Scaled + Patroli 60fps (titik jangkar tetap) */}
      <div
        ref={stageWrapperRef}
        className={`relative select-none shrink-0 will-change-transform ${sizeClass}`}
      >
        <canvas
          ref={canvasRef}
          aria-label="Animasi Kucing Punk"
          className="w-full h-full block pointer-events-none"
        />
      </div>
    </div>
  );
};
