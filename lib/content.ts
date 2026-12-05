// ─────────────────────────────────────────────────────────────────────────────
// All site content lives here. Edit this file to update the portfolio.
// Search for "TODO" to find placeholders that still need real values.
// ─────────────────────────────────────────────────────────────────────────────

export const site = {
  name: 'Yashas R',
  url: 'https://yashas-io.in',
  location: 'Bengaluru, India',
  // Shown in the nav clock, e.g. "bengaluru · 10:46 am ist"
  clock: { city: 'bengaluru', timeZone: 'Asia/Kolkata', zoneLabel: 'ist' },
  // Shown under your name and in link previews.
  tagline: 'Distributed Systems · Low Latency · HPC · ML Research',
  // TODO: write the meta description (search results and link previews, ~150 characters).
  description: '22M Software Engineer specialization in Distributed Systems, ML ',
  // TODO: one line about what you're working on right now.
  currently: 'BUILDING SOMETHING THAT HURTS MY BRAIN - Will report back if it compiles',
  // Short about text in the hero, between the tagline and the links. One string per paragraph.
  // Shown exactly as written (no case changes). Leave the array empty to hide the block.
  about: ["I'm 22, Software Engineer, my niche is low-level systems and ml infra,",
    'outside of code, i sketch sometimes and totally into sports ^^ '
  ] as string[],
}

export const links = {
  email: 'yashas.r.2004.07@gmail.com',
  github: 'https://github.com/Yashas2004',
  linkedin: 'https://www.linkedin.com/in/yashas-r-790316308',
  medium: 'https://medium.com/@yashas.r.2004.07',
  mediumFeed: 'https://medium.com/feed/@yashas.r.2004.07',
  githubRepos: 'https://github.com/Yashas2004?tab=repositories',
}

/** Ordered list of social links, reused by the hero, contact section and footer. */
export const socials = [
  { label: 'GitHub', href: links.github },
  { label: 'LinkedIn', href: links.linkedin },
  { label: 'Medium', href: links.medium },
  { label: 'Email', href: `mailto:${links.email}` },
]

export type Experience = {
  /** Leave empty to show "—". */
  year: string
  company: string
  role: string
  /** One line shown under the company and role. */
  oneLiner: string
}

export const experience: Experience[] = [
  {
    year: '2026',
    company: 'Way to Credit',
    role: 'Software Engineering Intern',
    oneLiner:
      'Sole developer of a live internal loan-status portal: PostgreSQL, Redis caching, JWT auth with refresh-token rotation and an idempotent credits ledger.',
  },
  {
    year: '2026',
    company: 'Supr Mentr',
    role: 'AI & Cloud Intern',
    oneLiner: 'Built Cognito, an autonomous research agent: a GPT-4o ReAct loop over a ChromaDB RAG pipeline.',
  },
  {
    year: '2025', // TODO: add the year of the CIIRC internship (not in the repo); shown as "—" until set
    company: 'CIIRC, JIT',
    role: 'Research Collaborator',
    oneLiner: 'Research on CNN classifiers for Edge AI', // TODO: expand with what you built or found
  },
]

const repo = (name: string) => `https://github.com/Yashas2004/${name}`

export type Project = {
  name: string
  /** Short label shown next to the name in the collapsed row. */
  kind: string
  /** One sentence shown when the row is expanded. */
  oneLiner: string
  /** Mono tag line shown under the one-liner. */
  tags: string
  /** GitHub URL. Leave empty to hide the link. */
  href: string
}

export const projects: Project[] = [
  {
    name: 'kvraft',
    kind: 'Raft KV store',
    oneLiner:
      'Distributed linearizable key-value store in Go: Raft consensus from scratch on a hand-built LSM-tree storage engine, chaos-tested with Porcupine.',
    tags: 'Go · Distributed systems · Raft · LSM-tree',
    href: repo('kvraft'),
  },
  {
    name: 'graphene',
    kind: 'Graph database',
    oneLiner:
      'Graph database from scratch in Go with zero dependencies: Cypher-like queries, WAL crash recovery, MVCC snapshot reads and leader-follower replication.',
    tags: 'Go · MVCC · WAL · Databases',
    href: repo('graphene'),
  },
  {
    name: 'tachyon',
    kind: 'Matching engine',
    oneLiner: 'Low-latency limit order book and matching engine in C++20 with a sharded lock-free TCP gateway.',
    tags: 'C++20 · Low-latency · Lock-free · epoll',
    href: repo('tachyon'),
  },
  {
    name: 'ferrite',
    kind: 'Rust compiler',
    oneLiner: 'A compiler for a subset of Rust, written in Rust, targeting x86-64 with linear-scan register allocation.',
    tags: 'Rust · Compilers · x86-64',
    href: repo('ferrite'),
  },
  {
    name: 'RE-coil',
    kind: 'Recommender system',
    oneLiner:
      'Self-improving short-video recommender: two-tower retrieval, multi-stage ranking and a Kafka-driven retrain loop with champion/challenger promotion. 21% → 61% watch rate.',
    tags: 'Go · Python · Kafka · Qdrant',
    href: repo('RE-coil'),
  },
  {
    name: 'Aether',
    kind: 'CLI shell',
    oneLiner:
      'Zero-dependency hybrid Linux/Windows shell in Go with concurrent pipelines, raw-mode line editing, runtime telemetry and native Win32 APIs.',
    tags: 'Go · Systems · Win32',
    href: repo('Aether'),
  },
  {
    name: 'SchedCore',
    kind: 'Task scheduler',
    oneLiner: 'A scheduling simulator and userspace multithreaded task scheduler, built from scratch in C with POSIX threads.',
    tags: 'C · OS · Multithreading',
    href: repo('SchedCore'),
  },
  {
    name: 'Colorize',
    kind: 'Image colorization GAN',
    oneLiner:
      'Conditional GAN in PyTorch that predicts ab from L in CIELAB, with a ResNet18-encoder U-Net generator and a PatchGAN discriminator.',
    tags: 'PyTorch · GANs · Computer vision',
    href: repo('Image-colorization-Pipeline-using-GANs'),
  },
]

export type Recognition = { year: string; title: string; detail: string; href?: string }

export const recognition: Recognition[] = [
  {
    year: '2025',
    title: 'IBM Mindscape Finalist',
    detail: 'Led a team of 3 among 300+ teams',
  },
  {
    year: '2024–25',
    title: 'Vice President, Rotaract Club JIT-3192',
    detail: 'Led 30+ members; organized community service projects',
  },
  {
    year: '2024',
    title: 'Book chapter, Taylor & Francis – CRC Press[Accepted]',
    detail: 'IoT-Enabled Machine Learning for Detecting Nutrition Deficiency Disorders in Mulberry Leaves',
    // TODO: optional link to the chapter
  },
  
]
