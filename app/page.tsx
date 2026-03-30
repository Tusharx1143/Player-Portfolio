'use client'

import { useState, useEffect, useRef } from 'react'
import {
  motion,
  useScroll,
  useTransform,
  useInView,
  useMotionValue,
  animate,
} from 'framer-motion'

// ─────────────────────────────────────────────────────────────
// Data
// ─────────────────────────────────────────────────────────────

const SKILLS = [
  { name: 'TypeScript', sym: 'TS',  level: 95, tier: 'SSS', col: '#00D4FF' },
  { name: 'React',      sym: '⚛',  level: 92, tier: 'SSS', col: '#00D4FF' },
  { name: 'Next.js',    sym: '▲',  level: 88, tier: 'SS',  col: '#00FF41' },
  { name: 'Node.js',    sym: 'N>', level: 85, tier: 'SS',  col: '#00FF41' },
  { name: 'Python',     sym: 'PY', level: 80, tier: 'S',   col: '#B86EFF' },
  { name: 'PostgreSQL', sym: 'DB', level: 75, tier: 'S',   col: '#00D4FF' },
  { name: 'Docker',     sym: '⬡',  level: 72, tier: 'A',   col: '#00D4FF' },
  { name: 'AWS',        sym: '☁',  level: 68, tier: 'A',   col: '#B86EFF' },
  { name: 'GraphQL',    sym: '◈',  level: 70, tier: 'A',   col: '#B86EFF' },
  { name: 'Redis',      sym: 'RD', level: 65, tier: 'B',   col: '#00FF41' },
  { name: 'Rust',       sym: '⚙',  level: 45, tier: 'B',   col: '#B86EFF' },
  { name: 'Solidity',   sym: 'ETH',level: 40, tier: 'B',   col: '#00D4FF' },
]

const PROJECTS = [
  {
    id: 1, name: 'NeuralForge', tag: 'AI Training Platform', status: 'DEPLOYED', col: '#00FF41',
    desc: 'Distributed ML model training with real-time metrics visualization and auto-scaling infrastructure. Supports PyTorch & TensorFlow.',
    stack: ['Python', 'PyTorch', 'React', 'Docker', 'K8s'],
  },
  {
    id: 2, name: 'CyberVault', tag: 'Zero-Knowledge Password Mgr', status: 'ACTIVE', col: '#00D4FF',
    desc: 'End-to-end encrypted vault with zero-knowledge architecture. AES-256 encryption, biometric auth, cross-platform browser extension.',
    stack: ['Rust', 'TypeScript', 'PostgreSQL', 'WASM'],
  },
  {
    id: 3, name: 'DataNexus', tag: 'Real-Time Analytics Engine', status: 'DEPLOYED', col: '#B86EFF',
    desc: 'Sub-100ms analytics pipeline processing 1M+ events/sec. Custom query language, visual dashboards, ML-powered anomaly detection.',
    stack: ['Go', 'Kafka', 'ClickHouse', 'React'],
  },
  {
    id: 4, name: 'PixelDrift', tag: '2D WebGL Game Engine', status: 'BETA', col: '#00FF41',
    desc: 'ECS-based game engine with custom GLSL shader pipeline. Includes physics, particle systems, and a hot-reload visual scene editor.',
    stack: ['TypeScript', 'WebGL', 'WebAssembly', 'Rust'],
  },
]

const STATS = [
  { value: 3,  suffix: '+', label: 'YRS EXP',     icon: '◉' },
  { value: 47, suffix: '',  label: 'PROJECTS',     icon: '◆' },
  { value: 12, suffix: '',  label: 'TECH MASTERED', icon: '◈' },
  { value: 99, suffix: '%', label: 'SATISFACTION',  icon: '★' },
]

const XP_BARS = [
  { skill: 'FRONTEND SYSTEMS',    value: 95, col: '#00FF41' },
  { skill: 'BACKEND ARCHITECTURE',value: 82, col: '#00D4FF' },
  { skill: 'DEVOPS / INFRA',      value: 68, col: '#B86EFF' },
  { skill: 'AI / ML RESEARCH',    value: 55, col: '#00D4FF' },
]

const TITLES = [
  'FULL STACK DEVELOPER',
  'SYSTEMS ARCHITECT',
  'OPEN SOURCE BUILDER',
  'AI/ML ENTHUSIAST',
]

// Fixed particle positions (avoids SSR mismatch)
const PARTICLES = [
  { x:  5, y: 15, s: 2,   d: 14 }, { x: 20, y:  8, s: 1,   d: 18 },
  { x: 35, y: 45, s: 3,   d: 12 }, { x: 50, y: 25, s: 1.5, d: 20 },
  { x: 65, y: 60, s: 2,   d: 16 }, { x: 80, y: 35, s: 1,   d: 11 },
  { x: 92, y: 70, s: 2.5, d: 15 }, { x: 12, y: 80, s: 1,   d: 19 },
  { x: 28, y: 92, s: 2,   d: 13 }, { x: 45, y: 72, s: 1.5, d: 17 },
  { x: 58, y: 85, s: 3,   d: 21 }, { x: 72, y: 15, s: 1,   d: 14 },
  { x: 88, y: 55, s: 2,   d: 16 }, { x:  3, y: 42, s: 1.5, d: 12 },
  { x: 95, y: 28, s: 2.5, d: 18 }, { x: 40, y:  5, s: 1,   d: 22 },
  { x: 15, y: 65, s: 2,   d: 15 }, { x: 70, y: 90, s: 1.5, d: 13 },
  { x: 55, y: 38, s: 3,   d: 19 }, { x: 25, y: 55, s: 1,   d: 16 },
]

// ─────────────────────────────────────────────────────────────
// Hooks
// ─────────────────────────────────────────────────────────────

function useTypewriter(phrases: string[], speed = 80) {
  const [state, setState] = useState({ text: '', idx: 0, char: 0, del: false })

  useEffect(() => {
    const { idx, char, del } = state
    const phrase = phrases[idx]

    const t = setTimeout(() => {
      if (!del) {
        if (char < phrase.length) {
          setState(s => ({ ...s, text: phrase.slice(0, s.char + 1), char: s.char + 1 }))
        } else {
          setTimeout(() => setState(s => ({ ...s, del: true })), 2200)
        }
      } else {
        if (char > 0) {
          setState(s => ({ ...s, text: phrase.slice(0, s.char - 1), char: s.char - 1 }))
        } else {
          setState(s => ({ ...s, del: false, idx: (s.idx + 1) % phrases.length }))
        }
      }
    }, del ? 35 : speed)

    return () => clearTimeout(t)
  }, [state, phrases, speed])

  return state.text
}

// ─────────────────────────────────────────────────────────────
// Utility
// ─────────────────────────────────────────────────────────────

const EASE = [0.16, 1, 0.3, 1] as const

function SectionTitle({ label, title }: { label: string; title: string }) {
  return (
    <div className="text-center mb-16">
      <motion.p
        className="font-mono text-xs text-cyber-green/60 tracking-[0.3em] mb-3"
        initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
      >
        {label}
      </motion.p>
      <motion.h2
        className="font-pixel text-white text-lg md:text-2xl leading-loose"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}
      >
        {title}<span className="text-cyber-green animate-blink">_</span>
      </motion.h2>
      <motion.div
        className="w-24 h-px bg-cyber-green mx-auto mt-4"
        style={{ boxShadow: '0 0 8px #00FF41' }}
        initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }}
        transition={{ duration: 0.6, ease: EASE, delay: 0.3 }}
      />
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// Nav
// ─────────────────────────────────────────────────────────────

function Nav() {
  const { scrollY } = useScroll()
  const bg = useTransform(scrollY, [0, 60], ['rgba(10,10,15,0)', 'rgba(10,10,15,0.96)'])

  return (
    <motion.nav
      className="fixed top-0 inset-x-0 z-50 flex items-center justify-between px-6 md:px-12 py-4 border-b border-cyber-green/10"
      style={{ backgroundColor: bg, backdropFilter: 'blur(14px)' }}
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: EASE, delay: 0.2 }}
    >
      <span
        className="font-pixel text-cyber-green text-xs"
        style={{ textShadow: '0 0 10px #00FF41' }}
      >
        &lt;PLAYER_ONE/&gt;
      </span>

      <div className="hidden md:flex gap-8">
        {['ABOUT', 'SKILLS', 'PROJECTS', 'CONTACT'].map(s => (
          <a
            key={s}
            href={`#${s.toLowerCase()}`}
            className="font-mono text-xs text-gray-500 hover:text-cyber-green transition-colors duration-200 relative group"
          >
            {s}
            <span className="absolute -bottom-1 left-0 w-0 h-px bg-cyber-green group-hover:w-full transition-all duration-300" />
          </a>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cyber-green animate-pulse" />
        <span className="font-mono text-xs text-cyber-green/50">SYS:ONLINE</span>
      </div>
    </motion.nav>
  )
}

// ─────────────────────────────────────────────────────────────
// Hero
// ─────────────────────────────────────────────────────────────

function Hero() {
  const title = useTypewriter(TITLES)

  return (
    <section id="hero" className="relative min-h-screen flex items-center justify-center overflow-hidden bg-cyber-black">
      {/* Cyber grid */}
      <div
        className="absolute inset-0 opacity-100"
        style={{
          backgroundImage:
            'linear-gradient(rgba(0,255,65,0.04) 1px, transparent 1px),' +
            'linear-gradient(90deg, rgba(0,255,65,0.04) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* CRT scanlines */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.06) 2px, rgba(0,0,0,0.06) 4px)',
        }}
      />

      {/* Moving glow sweep */}
      <motion.div
        className="absolute inset-x-0 h-40 pointer-events-none"
        style={{ background: 'linear-gradient(to bottom, transparent, rgba(0,255,65,0.025), transparent)' }}
        animate={{ y: ['-20vh', '120vh'] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'linear', repeatDelay: 3 }}
      />

      {/* Floating particles */}
      {PARTICLES.map((p, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full bg-cyber-green"
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.s, height: p.s }}
          animate={{ y: [0, -18, 0], opacity: [0.35, 0.7, 0.35] }}
          transition={{ duration: p.d, repeat: Infinity, ease: 'easeInOut', delay: i * 0.25 }}
        />
      ))}

      {/* Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, transparent 35%, rgba(10,10,15,0.85) 100%)' }}
      />

      {/* Content */}
      <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
        {/* Boot line */}
        <motion.p
          className="font-mono text-cyber-green/50 text-xs mb-8 tracking-widest"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
        >
          [BOOT SEQUENCE COMPLETE] ─── PORTFOLIO v2.0.47 ─── SECURE
        </motion.p>

        {/* Glitch name */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.6, ease: EASE }}
        >
          <h1
            className="glitch font-pixel text-4xl md:text-6xl lg:text-7xl text-white leading-tight mb-4"
            data-text="TUSHAR_KONDE"
            style={{ textShadow: '0 0 30px rgba(255,255,255,0.15)' }}
          >
            TUSHAR_KONDE
          </h1>
        </motion.div>

        {/* Typewriter */}
        <motion.div
          className="flex items-center justify-center gap-2 mb-6 h-8"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}
        >
          <span className="font-mono text-cyber-blue text-sm md:text-base">{'>'}</span>
          <span
            className="font-mono text-cyber-green text-sm md:text-base"
            style={{ textShadow: '0 0 8px #00FF41' }}
          >
            {title}
          </span>
          <span className="cursor-blink" />
        </motion.div>

        {/* Bio */}
        <motion.p
          className="font-mono text-gray-400 text-sm md:text-base max-w-lg mx-auto mb-10 leading-relaxed"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 0.6, ease: EASE }}
        >
          Crafting high-performance systems at the intersection of AI, security, and immersive UX.
        </motion.p>

        {/* CTAs */}
        <motion.div
          className="flex flex-col sm:flex-row gap-4 justify-center"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.3, duration: 0.6, ease: EASE }}
        >
          <a
            href="#projects"
            className="font-pixel text-xs px-7 py-3 bg-cyber-green text-cyber-black border border-cyber-green hover:bg-transparent hover:text-cyber-green transition-all duration-300 animate-neon-pulse"
          >
            VIEW_PROJECTS
          </a>
          <a
            href="#contact"
            className="font-pixel text-xs px-7 py-3 text-cyber-blue border border-cyber-blue hover:bg-cyber-blue hover:text-cyber-black transition-all duration-300"
            style={{ boxShadow: '0 0 12px rgba(0,212,255,0.25)' }}
          >
            INIT_CONTACT
          </a>
        </motion.div>

        {/* Scroll hint */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <span className="font-mono text-cyber-green/30 text-xs tracking-widest">SCROLL</span>
          <div className="w-px h-10 bg-gradient-to-b from-cyber-green to-transparent" />
        </motion.div>
      </div>
    </section>
  )
}

// ─────────────────────────────────────────────────────────────
// About
// ─────────────────────────────────────────────────────────────

function StatCounter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref as React.RefObject<Element>, { once: true })
  const mv = useMotionValue(0)

  useEffect(() => {
    if (!inView) return
    const ctrl = animate(mv, value, {
      duration: 2.5,
      ease: 'easeOut',
      onUpdate: v => { if (ref.current) ref.current.textContent = Math.round(v) + suffix },
    })
    return () => ctrl.stop()
  }, [inView, value, suffix, mv])

  return (
    <span ref={ref} className="font-pixel text-2xl md:text-3xl text-cyber-green"
      style={{ textShadow: '0 0 12px #00FF41' }}>
      0{suffix}
    </span>
  )
}

function XPBar({ skill, value, col }: { skill: string; value: number; col: string }) {
  const ref = useRef(null)
  const inView = useInView(ref as React.RefObject<Element>, { once: true })

  return (
    <div ref={ref} className="mb-5">
      <div className="flex justify-between mb-2">
        <span className="font-mono text-xs text-gray-400">{skill}</span>
        <span className="font-mono text-xs" style={{ color: col }}>{value} / 100 XP</span>
      </div>
      <div className="h-2 bg-gray-800 border border-gray-700 overflow-hidden relative">
        {/* Pixel notches */}
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="absolute top-0 bottom-0 w-px bg-gray-900/60 z-10" style={{ left: `${(i + 1) * 10}%` }} />
        ))}
        <motion.div
          className="h-full absolute inset-y-0 left-0"
          initial={{ width: 0 }}
          animate={inView ? { width: `${value}%` } : {}}
          transition={{ duration: 1.6, ease: EASE, delay: 0.2 }}
          style={{ background: col, boxShadow: `0 0 8px ${col}` }}
        />
      </div>
    </div>
  )
}

function About() {
  return (
    <section id="about" className="py-24 px-6 max-w-6xl mx-auto">
      <SectionTitle label="// PLAYER_PROFILE" title="ABOUT ME" />

      <div className="grid md:grid-cols-2 gap-12 items-start">
        {/* Left */}
        <div>
          <motion.div
            className="border border-cyber-green/20 p-6 bg-cyber-surface mb-8"
            initial={{ opacity: 0, x: -40 }} whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.7, ease: EASE }}
          >
            <p className="font-mono text-xs text-cyber-green/50 mb-4">&gt; ACCESSING_PROFILE...</p>
            <p className="font-mono text-gray-300 text-sm leading-loose mb-4">
              Hi, I&apos;m Alex — a full-stack developer who builds systems that scale. I specialize in high-performance
              web applications, distributed systems, and AI-powered products.
            </p>
            <p className="font-mono text-gray-300 text-sm leading-loose">
              When I&apos;m not shipping code, I contribute to open source, explore game development, and hunt for obscure
              tech rabbit holes.
            </p>
          </motion.div>

          <div>
            {XP_BARS.map((bar, i) => (
              <motion.div
                key={bar.skill}
                initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.5, ease: EASE, delay: i * 0.1 }}
              >
                <XPBar {...bar} />
              </motion.div>
            ))}
          </div>
        </div>

        {/* Right */}
        <div>
          {/* Stat cards */}
          <div className="grid grid-cols-2 gap-4 mb-8">
            {STATS.map((s, i) => (
              <motion.div
                key={s.label}
                className="border border-cyber-green/20 bg-cyber-surface p-5 text-center hover:border-cyber-green/50 transition-colors"
                initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.5, ease: EASE, delay: i * 0.1 }}
              >
                <div className="font-pixel text-xl text-cyber-green/30 mb-2">{s.icon}</div>
                <div className="flex items-end justify-center gap-0 mb-1">
                  <StatCounter value={s.value} suffix={s.suffix} />
                </div>
                <p className="font-mono text-xs text-gray-500 tracking-widest">{s.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Character sheet */}
          <motion.div
            className="border border-cyber-purple/30 p-6 bg-cyber-surface"
            style={{ boxShadow: '0 0 20px rgba(184,110,255,0.05)' }}
            initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.7, ease: EASE, delay: 0.2 }}
          >
            <p className="font-pixel text-cyber-purple text-xs mb-5">// CHARACTER_SHEET</p>
            {[
              ['CLASS',    'Full Stack Developer'],
              ['LEVEL',    '47'],
              ['GUILD',    'Open Source Alliance'],
              ['LOCATION', 'San Francisco, CA'],
              ['STATUS',   'SEEKING QUESTS ◉'],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between items-center py-2 border-b border-gray-800 last:border-0">
                <span className="font-mono text-xs text-gray-600">{k}</span>
                <span className="font-mono text-xs text-white">{v}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  )
}

// ─────────────────────────────────────────────────────────────
// Skills
// ─────────────────────────────────────────────────────────────

function SkillCard({ skill, delay }: { skill: typeof SKILLS[0]; delay: number }) {
  return (
    <motion.div
      className="relative border bg-cyber-card p-4 cursor-default group hover:bg-cyber-surface transition-colors duration-200"
      style={{ borderColor: `${skill.col}30` }}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, ease: EASE, delay }}
      whileHover={{
        borderColor: skill.col,
        boxShadow: `0 0 20px ${skill.col}30`,
        y: -4,
        transition: { duration: 0.2 },
      }}
    >
      {/* Tier badge */}
      <span
        className="absolute top-2 right-2 font-pixel text-[9px]"
        style={{ color: skill.col }}
      >
        [{skill.tier}]
      </span>

      {/* Icon */}
      <div
        className="w-11 h-11 flex items-center justify-center font-pixel text-base border mb-3"
        style={{ borderColor: `${skill.col}60`, color: skill.col, boxShadow: `0 0 8px ${skill.col}40` }}
      >
        {skill.sym}
      </div>

      <p className="font-mono text-white text-xs mb-2 group-hover:text-cyber-green transition-colors">{skill.name}</p>

      {/* Level bar */}
      <div className="h-1 bg-gray-800 overflow-hidden mb-1">
        <motion.div
          className="h-full"
          initial={{ width: 0 }}
          whileInView={{ width: `${skill.level}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: EASE, delay: delay + 0.2 }}
          style={{ background: skill.col, boxShadow: `0 0 4px ${skill.col}` }}
        />
      </div>
      <p className="font-mono text-[10px]" style={{ color: `${skill.col}90` }}>
        LVL {skill.level}
      </p>
    </motion.div>
  )
}

function Skills() {
  return (
    <section id="skills" className="py-24 px-6 bg-cyber-surface">
      <div className="max-w-6xl mx-auto">
        <SectionTitle label="// ABILITY_TREE" title="TECH STACK" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {SKILLS.map((skill, i) => (
            <SkillCard key={skill.name} skill={skill} delay={i * 0.05} />
          ))}
        </div>
      </div>
    </section>
  )
}

// ─────────────────────────────────────────────────────────────
// Projects
// ─────────────────────────────────────────────────────────────

function ProjectCard({ project, delay }: { project: typeof PROJECTS[0]; delay: number }) {
  const [flipped, setFlipped] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, ease: EASE, delay }}
    >
      <div
        className={`flip-card h-72 cursor-pointer${flipped ? ' flipped' : ''}`}
        onMouseEnter={() => setFlipped(true)}
        onMouseLeave={() => setFlipped(false)}
        onClick={() => setFlipped(f => !f)}
      >
        <div className="flip-inner relative w-full h-full">

          {/* ── Front ── */}
          <div
            className="flip-front absolute inset-0 border bg-cyber-surface p-6 flex flex-col justify-between overflow-hidden"
            style={{ borderColor: `${project.col}30` }}
          >
            {/* Scanline overlay */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.07) 3px, rgba(0,0,0,0.07) 4px)',
              }}
            />

            <div className="relative z-10 flex justify-between items-start">
              <span className="font-mono text-xs" style={{ color: `${project.col}80` }}>
                PROJECT_{String(project.id).padStart(3, '0')}
              </span>
              <span
                className="font-pixel text-[9px] border px-2 py-1"
                style={{ color: project.col, borderColor: `${project.col}60` }}
              >
                {project.status}
              </span>
            </div>

            <div className="relative z-10">
              <h3
                className="font-pixel text-base mb-2"
                style={{ color: project.col, textShadow: `0 0 12px ${project.col}` }}
              >
                {project.name}
              </h3>
              <p className="font-mono text-gray-400 text-xs leading-relaxed">{project.tag}</p>
            </div>

            <div className="relative z-10 flex flex-wrap gap-2">
              {project.stack.slice(0, 3).map(s => (
                <span
                  key={s}
                  className="font-mono text-[10px] border px-2 py-0.5"
                  style={{ borderColor: `${project.col}40`, color: `${project.col}80` }}
                >
                  {s}
                </span>
              ))}
              {project.stack.length > 3 && (
                <span className="font-mono text-[10px] text-gray-600">+{project.stack.length - 3}</span>
              )}
            </div>

            <p
              className="absolute bottom-3 right-4 font-mono text-[10px] text-gray-700"
            >
              HOVER TO INSPECT ▸
            </p>
          </div>

          {/* ── Back ── */}
          <div
            className="flip-back absolute inset-0 border p-6 flex flex-col justify-between"
            style={{
              background: '#0D0D1A',
              borderColor: project.col,
              boxShadow: `inset 0 0 30px ${project.col}08`,
            }}
          >
            <div>
              <p className="font-pixel text-[9px] mb-3" style={{ color: project.col }}>
                // DESCRIPTION
              </p>
              <p className="font-mono text-gray-300 text-xs leading-relaxed">{project.desc}</p>
            </div>

            <div>
              <p className="font-pixel text-[9px] mb-2" style={{ color: project.col }}>// TECH_STACK</p>
              <div className="flex flex-wrap gap-1.5 mb-5">
                {project.stack.map(s => (
                  <span key={s} className="font-mono text-[10px] text-gray-400 border border-gray-700 px-2 py-0.5">
                    {s}
                  </span>
                ))}
              </div>

              <div className="flex gap-3">
                <a
                  href="#"
                  className="font-pixel text-[9px] border px-3 py-2 transition-all duration-200 hover:bg-white/5"
                  style={{ borderColor: project.col, color: project.col }}
                  onClick={e => e.stopPropagation()}
                >
                  GITHUB
                </a>
                <a
                  href="#"
                  className="font-pixel text-[9px] px-3 py-2 text-cyber-black transition-all duration-200 hover:opacity-80"
                  style={{ background: project.col }}
                  onClick={e => e.stopPropagation()}
                >
                  LIVE →
                </a>
              </div>
            </div>
          </div>

        </div>
      </div>
    </motion.div>
  )
}

function Projects() {
  return (
    <section id="projects" className="py-24 px-6 max-w-6xl mx-auto">
      <SectionTitle label="// MISSION_LOG" title="PROJECTS" />
      <div className="grid sm:grid-cols-2 gap-5">
        {PROJECTS.map((p, i) => (
          <ProjectCard key={p.id} project={p} delay={i * 0.1} />
        ))}
      </div>
    </section>
  )
}

// ─────────────────────────────────────────────────────────────
// Contact / Terminal
// ─────────────────────────────────────────────────────────────

const BOOT_LINES = [
  '> INITIATING SECURE CHANNEL...',
  '> ENCRYPTION: AES-256 ✓',
  '> FIREWALL: BYPASSED ✓',
  '> CHANNEL OPEN. PROCEED.',
  '',
]

function Contact() {
  const [form, setForm]           = useState({ name: '', email: '', message: '' })
  const [active, setActive]       = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone]           = useState(false)
  const [lines, setLines]         = useState<string[]>([])

  // Stagger boot lines on mount
  useEffect(() => {
    BOOT_LINES.forEach((line, i) => {
      setTimeout(() => setLines(prev => [...prev, line]), i * 300)
    })
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setLines(l => [
      ...l,
      `> NAME: ${form.name}`,
      `> EMAIL: ${form.email}`,
      `> MSG: [${form.message.length} bytes]`,
      '> ENCRYPTING...',
    ])
    setTimeout(() => {
      setLines(l => [...l, '> TRANSMITTING...'])
      setTimeout(() => {
        setLines(l => [...l, '> MESSAGE DELIVERED ✓', '> AWAITING RESPONSE...', ''])
        setSubmitting(false)
        setDone(true)
      }, 1000)
    }, 1500)
  }

  return (
    <section id="contact" className="py-24 px-6 bg-cyber-surface">
      <div className="max-w-2xl mx-auto">
        <SectionTitle label="// COMM_TERMINAL" title="CONTACT" />

        <motion.div
          className="border border-cyber-green/40 bg-cyber-black"
          style={{ boxShadow: '0 0 40px rgba(0,255,65,0.06)' }}
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          {/* Title bar */}
          <div className="flex items-center gap-2 px-4 py-3 border-b border-cyber-green/20 bg-cyber-card">
            <div className="w-3 h-3 rounded-full bg-red-500/70" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
            <div className="w-3 h-3 rounded-full bg-cyber-green/70" />
            <span className="font-mono text-xs text-cyber-green/40 ml-3">
              terminal — contact@portfolio:~$
            </span>
          </div>

          {/* Terminal body */}
          <div className="p-6 font-mono text-xs">
            {/* Boot output */}
            <div className="mb-5 space-y-1">
              {lines.map((line, i) => (
                <motion.p
                  key={i}
                  className="text-cyber-green/50"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  transition={{ duration: 0.2 }}
                >
                  {line}
                </motion.p>
              ))}
            </div>

            {!done ? (
              <form onSubmit={handleSubmit} className="space-y-5">
                {(
                  [
                    { key: 'name',    label: 'IDENTIFY_SELF', type: 'text',     placeholder: 'Your name...' },
                    { key: 'email',   label: 'COMM_CHANNEL',  type: 'email',    placeholder: 'your@email.com' },
                    { key: 'message', label: 'TRANSMIT_MSG',  type: 'textarea', placeholder: 'Your message...' },
                  ] as const
                ).map(field => (
                  <div key={field.key}>
                    <label className="text-cyber-green/50 block mb-1.5">&gt; {field.label}:</label>
                    <div className="flex items-start gap-2">
                      <span className="text-cyber-green mt-0.5">$</span>
                      {field.type === 'textarea' ? (
                        <textarea
                          rows={4}
                          placeholder={field.placeholder}
                          value={form[field.key as keyof typeof form]}
                          onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))}
                          onFocus={() => setActive(field.key)}
                          onBlur={() => setActive(null)}
                          className="flex-1 bg-transparent border-b border-cyber-green/25 focus:border-cyber-green outline-none text-white placeholder-gray-700 resize-none transition-colors py-0.5 leading-relaxed"
                          required
                        />
                      ) : (
                        <input
                          type={field.type}
                          placeholder={field.placeholder}
                          value={form[field.key as keyof typeof form]}
                          onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))}
                          onFocus={() => setActive(field.key)}
                          onBlur={() => setActive(null)}
                          className="flex-1 bg-transparent border-b border-cyber-green/25 focus:border-cyber-green outline-none text-white placeholder-gray-700 transition-colors py-0.5"
                          required
                        />
                      )}
                      {active === field.key && <span className="cursor-blink mt-0.5 flex-shrink-0" />}
                    </div>
                  </div>
                ))}

                <div className="pt-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="font-pixel text-[10px] px-6 py-3 border border-cyber-green text-cyber-green hover:bg-cyber-green hover:text-cyber-black transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{ boxShadow: submitting ? 'none' : '0 0 12px rgba(0,255,65,0.25)' }}
                  >
                    {submitting ? '> TRANSMITTING...' : '> SEND_MESSAGE'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-2">
                <p className="text-cyber-green">✓ MESSAGE RECEIVED</p>
                <p className="text-cyber-green">✓ ETA: 24-48 HOURS</p>
                <p className="text-gray-600">SESSION TERMINATED.</p>
                <span className="cursor-blink" />
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  )
}

// ─────────────────────────────────────────────────────────────
// Footer
// ─────────────────────────────────────────────────────────────

function Footer() {
  return (
    <footer className="border-t border-cyber-green/10 py-10 px-6 text-center">
      <div className="flex justify-center flex-wrap gap-6 mb-5">
        {[
          { n: 'GITHUB',   h: '#' },
          { n: 'LINKEDIN', h: '#' },
          { n: 'TWITTER',  h: '#' },
          { n: 'EMAIL',    h: '#' },
        ].map(({ n, h }) => (
          <a
            key={n}
            href={h}
            className="font-mono text-xs text-gray-600 hover:text-cyber-green transition-colors duration-200"
          >
            {n}
          </a>
        ))}
      </div>
      <p className="font-mono text-xs text-gray-700 mb-1">
        &lt;BUILT_WITH: NEXT.JS + TAILWIND + FRAMER_MOTION/&gt;
      </p>
      <p className="font-mono text-xs text-cyber-green/20">
        © 2025 TUSHAR_KONDE — ALL_RIGHTS_RESERVED
      </p>
    </footer>
  )
}

// ─────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────

export default function Portfolio() {
  return (
    <main className="bg-cyber-black text-white scanlines overflow-x-hidden">
      <Nav />
      <Hero />
      <About />
      <Skills />
      <Projects />
      <Contact />
      <Footer />
    </main>
  )
}
