import { Article } from '../src/types';

export const FallbackFeed: Article[] = [
  {
    id: "fb-1",
    title: "The Geopolitical Tug-of-War Over Deep-Sea Mining Choke Points",
    source: "Reuters",
    url: "https://www.reuters.com/business/geopolitics-deep-sea-metals-choke-points-2026",
    publishedAt: "2026-05-23T06:00:00Z",
    category: "top",
    readTime: "7 mins",
    importanceScore: 92,
    summaryPoints: [
      "Clashes increase in international waters over licenses for polymetallic nodule extraction, vital for next-gen solid-state EV batteries.",
      "A new regulatory draft from the International Seabed Authority (ISA) has sparked friction between a coalition of Pacific nations and industrial superpowers.",
      "Marine biologists warn that the extraction dust plumes could permanently damage benthic ecosystems that act as carbon sinks."
    ],
    whyItMatters: "Deep-sea nodules contain massive concentrations of cobalt, nickel, and manganese. Transitioning to green energy requires these resources, but mining them poses irreversible ecological risks and opens up new territorial disputes.",
    backgroundContext: "The Clarion-Clipperton Zone in the Pacific Ocean holds more manganese, helium, and nickel than all terrestrial deposits combined. Regulatory voids have held back exploitation for decades, but modern deep-sea drone technology has made extraction economically viable in 2026.",
    keyEntities: ["Clarion-Clipperton Zone", "International Seabed Authority", "Cobalt", "Nickel", "Solid-state batteries"]
  },
  {
    id: "fb-2",
    title: "Explained: The Evolution of India’s Unified Health Interface (UHI)",
    source: "Indian Express Explained",
    url: "https://indianexpress.com/article/explained/india-unified-health-interface-uhi-impact-2026",
    publishedAt: "2026-05-23T05:30:00Z",
    category: "india",
    readTime: "6 mins",
    importanceScore: 88,
    summaryPoints: [
      "The UHI framework standardizes hospital appointment bookings, teleconsultation, and laboratory reports, acting as an open registry.",
      "Unlike closed platforms, UHI allows any compatible app (from public networks to private consults) to interact seamlessly.",
      "The data privacy mechanism utilizes zero-knowledge proofs (ZKPs) to verify insurance claims without revealing complete medical sheets."
    ],
    whyItMatters: "UHI is the health sector equivalent of UPI. It democratizes access to medicine across tier-3 cities and villages by establishing interoperable registries, shifting medical governance from siloed corporate networks to open-source protocols.",
    backgroundContext: "Launched under the National Digital Health Mission, UHI sought to solve extreme fragmentation in Indian healthcare. Citizens previously had to maintain multiple proprietary apps, leading to lost historical health records and administrative bottlenecks.",
    keyEntities: ["Unified Health Interface", "Zero-Knowledge Proofs", "NDHM", "Ayushman Bharat", "Interoperability"]
  },
  {
    id: "fb-3",
    title: "Europe's Ultra-High Voltage Grid Expansion and the Intermittent Power Paradox",
    source: "The Hindu Explained",
    url: "https://www.thehindu.com/sci-tech/technology/europe-high-voltage-supergrid-power-grid-trends",
    publishedAt: "2026-05-23T04:15:00Z",
    category: "world",
    readTime: "8 mins",
    importanceScore: 84,
    summaryPoints: [
      "A trans-continental initiatives to construct a High-Voltage Direct Current (HVDC) 'supergrid' is gaining rapid propulsion.",
      "The goal is to link solar arrays in Southern Europe and Northern Africa directly to wind farms in the North Sea.",
      "The core bottleneck remains 'grid inertia'—with traditional gas turbines retiring, the grid lacks rotating mass to naturally stabilize frequency fluctuations."
    ],
    whyItMatters: "Renewable energy is highly intermittent. A massive HVDC supergrid allows countries experiencing peak generation to steer surplus electrons thousands of miles away instantly, preventing localized grid crashes and power waste.",
    backgroundContext: "Traditionally, domestic power grids were designed as isolated hubs. Moving power between countries required inefficient AC conversion. Alternating Current suffers high thermal losses over long distances, whereas Direct Current (HVDC) can transmit energy with minimal depletion.",
    keyEntities: ["HVDC", "North Sea Wind", "Southern Solar Array", "Grid Inertia", "Alternating Current"]
  },
  {
    id: "fb-4",
    title: "The Mathematical Quest to Decode 'Emergent Complexity' in Giant Neural Networks",
    source: "Quanta Magazine",
    url: "https://www.quantamagazine.org/the-mathematics-of-emergent-capabilities-in-ai",
    publishedAt: "2026-05-22T14:00:00Z",
    category: "science",
    readTime: "9 mins",
    importanceScore: 90,
    summaryPoints: [
      "Theoretical computer scientists have published a unified model attempting to explain why large language models abruptly learn logical reasoning at specific scale thresholds.",
      "By modeling deep neural transitions as 'phase changes' analogous to water freezing, researchers proved that capability climbs are mathematically predictable rather than random.",
      "The theory suggests that multi-step reasoning is not a separate skill but rather the spatial clustering of simple associational circuits."
    ],
    whyItMatters: "Understanding 'emergence' is the holy grail of machine learning safety. Reclassification of AI capabilities from mystery to predictable phase changes lets developers plan safety alignments before scaling computational models.",
    backgroundContext: "For years, engineers observed that scaling a model by 10x suddenly enabled it to solve math problems it previously scored zero on. This non-linear growth was called 'emergent capabilities' and spawned intense debate over whether it was a real cognitive jump or a measurement artifact.",
    keyEntities: ["Phase Transitions", "Emergence", "Statistical Mechanics", "Neural Networks", "Mathematical Modeling"]
  },
  {
    id: "fb-5",
    title: "Silicon Photonics and the Thermal Choke of Modern AI Compute Warehouses",
    source: "Ars Technica",
    url: "https://arstechnica.com/science/2026/05/integrated-silicon-photonics-ai-compute-efficiency",
    publishedAt: "2026-05-21T18:30:00Z",
    category: "science",
    readTime: "5 mins",
    importanceScore: 89,
    summaryPoints: [
      "Modern AI hyperscale data centers are hitting severe power density blockades due to the physical limits of copper wiring linking accelerators.",
      "Integrated silicon photonics chips replace copper traces with sub-microscopic lasers, transferring data via light pulses directly on the silicon substrate.",
      "Commercial deployments have proven a 5x drop in interconnect power dissipation and cut chip-to-chip latency to near-zero thresholds."
    ],
    whyItMatters: "Up to 30% of a modern data center's electrical consumption is purely wasted on resistance-induced heat inside cabling. Moving from electrons to photons on-chip allows computational scaling without thermal meltdown.",
    backgroundContext: "As transistors shrank down below 3 nanometers, copper wiring became a massive bottleneck. The resistance of microscopic copper leads is so high that chips throttle themselves to avoid burning up. Silicon photonics integrates laser diodes directly on standard CMOS foundry nodes.",
    keyEntities: ["Silicon Photonics", "CMOS foundries", "Copper trace resistance", "Interconnects", "Thermal dissipation"]
  },
  {
    id: "fb-6",
    title: "The Lost Art of Deep Leisure: Why Boredom Synthesizes Creative Breakthroughs",
    source: "Aeon",
    url: "https://aeon.co/essays/why-scholarly-leisure-otium-is-essential-for-creative-work",
    publishedAt: "2026-05-20T10:00:00Z",
    category: "longform",
    readTime: "12 mins",
    importanceScore: 85,
    summaryPoints: [
      "The ancient Roman concept of 'Otium'—purposeful, non-commercial leisure—has been completely replaced by modern 'micro-entertainment' loops.",
      "Neurological scans show that the Default Mode Network (DMN), critical for long-term memory integration and moral reasoning, only fully activates when the mind is free from task-driven stimulation.",
      "Constant consumption of bite-sized algorithmic information produces a state of perpetual hyper-vigilance, preventing sub-conscious pattern linking."
    ],
    whyItMatters: "True intellectual depth requires sustained periods of cognitive inactivity. Continuous 'doomscrolling' acts as a cognitive block, substituting rich internal mental representations with shallow media loops.",
    backgroundContext: "Historically, major scientific discoveries (such as Newton's mechanics or Darwin's evolution) were formulated during elongated periods of mental isolation. Today, ambient cognitive downtime is immediately filled by mobile screen stimuli.",
    keyEntities: ["Otium", "Default Mode Network", "Attention Economy", "Neurological Integration", "Cognitive Leisure"]
  },
  {
    id: "fb-7",
    title: "Demographic Deflation and the Rise of Automated Care Ecosystems",
    source: "Reuters",
    url: "https://www.reuters.com/world/demographics-automation-aging-population-trends-2026",
    publishedAt: "2026-05-23T08:10:00Z",
    category: "world",
    readTime: "7 mins",
    importanceScore: 86,
    summaryPoints: [
      "As birth rates decline globally, elderly dependency ratios are reaching critical limits in Northeast Asia and Southern Europe.",
      "Governments are subsidizing 'ambient care homes' equipped with arrays of non-invasive LIDAR and thermal sensors to safely monitor health indices.",
      "Economists argue that shifting labor from production to eldercare threatens long-term GDP growth unless autonomous systems bridge the gap."
    ],
    whyItMatters: "Demographic shrinkage is no longer a future prediction; it is an active economic reality in 2026. Automated care platforms are transitioning from novelty to necessary national defense assets to protect labor resources.",
    backgroundContext: "Countries like South Korea and Italy are experiencing fertility rates well below 1.1. This leaves a tiny shrinking workforce to support a ballooning retirement-age populace, bankrupting traditional pension plans.",
    keyEntities: ["Demographic Deflation", "Eldercare Automation", "LIDAR monitoring", "Dependency Ratio", "GDP output"]
  },
  {
    id: "fb-8",
    title: "Decentralized Proof-of-Location Protocols to Counter GPS Spoofing in Drone Delivery",
    source: "Hacker News",
    url: "https://news.ycombinator.com/item?id=51829021",
    publishedAt: "2026-05-22T09:45:00Z",
    category: "business",
    readTime: "6 mins",
    importanceScore: 81,
    summaryPoints: [
      "A surge in military-grade GPS spoofing across commercial shipping lanes has spread to local drone logistics corridors.",
      "Startups are testing peer-to-peer radio frequency (RF) triangulation networks where local nodes cryptographically verify location.",
      "These systems do not rely on satellites, creating localized maps that are immune to space-to-ground signal jam attempts."
    ],
    whyItMatters: "Autonomous systems cannot function without absolute positioning trust. By establishing localized cryptographic location verification, shipping networks can bypass vulnerable orbital signals entirely.",
    backgroundContext: "GPS signals generated by orbital satellites are incredibly faint, making them easy to overrun with low-power ground transmitters. This causes drones to believe they are miles away from their actual locations, triggering automatic emergency crash routines.",
    keyEntities: ["GPS Spoofing", "Proof-of-Location", "Radio Triangulation", "Autonomous Systems", "Cryptographic Trust"]
  },
  {
    id: "fb-9",
    title: "Wildcard: Reconstructing the Bronze Age Acoustic Experience through Archaeoacoustics",
    source: "The Hindu Explained",
    url: "https://www.thehindu.com/features/history-archaeoacoustics-reconstructing-ancient-sounds",
    publishedAt: "2026-05-21T10:15:00Z",
    category: "wildcard",
    readTime: "8 mins",
    importanceScore: 83,
    summaryPoints: [
      "Researchers are using spatial impulse response technology to map how ancient temples, theaters, and monuments amplified specific vocal frequencies.",
      "The tests show that megalithic structures like South India’s musical pillars were purposefully carved to resonate at sub-audible frequencies.",
      "These infrasonic frequencies are proven to induce mild states of auditory euphoria and optical illusions in human subjects."
    ],
    whyItMatters: "Archaeology has been heavily ocular-centric. By restoring the acoustic landscape of ancient architectural wonders, scientists uncover how sound was engineered to elicit structural awe and coordinate mass religious spaces.",
    backgroundContext: "Archaeoacoustics is a multidisciplinary field merging acoustic engineering, history, and physics. Historically, structures like Stonehenge or Indian monolithic rock temples were analyzed purely for celestial alignments rather than structural audio feedback properties.",
    keyEntities: ["Archaeoacoustics", "Infrasound", "Musical Monoliths", "Spatial Impulse Response", "Somatic Resonance"]
  },
  {
    id: "fb-10",
    title: "Wisdom Briefing: Daniel Kahneman’s 'Thinking, Fast and Slow' on Cognitive Architecture",
    source: "Masterclass Library",
    url: "https://www.psychological-science-archive.org/classics/daniel-kahneman-thinking-fast-slow-summary",
    publishedAt: "2026-05-23T04:00:00Z",
    category: "wisdom",
    readTime: "8 mins",
    importanceScore: 95,
    summaryPoints: [
      "System 1 operates automatically and quickly, with little or no effort and no sense of voluntary control, driving intuitive decisions.",
      "System 2 allocates attention to the effortful mental operations that demand it, including complex computations, but is inherently lazy.",
      "Over-reliance on System 1 heuristic shortcuts creates systemic cognitive biases, such as loss aversion and substitution bias."
    ],
    whyItMatters: "Kahneman's dual-system framework shattered standard assumptions. Understanding the biological lazy default of System 2 allows analytical thinkers to architect blind-spot overrides in critical decision-making contexts.",
    backgroundContext: "A Nobel-laureate cornerstone of behavioral economics, this work dismantled the classical economic theory of 'Homo economicus'—the assumption that human actors always behave as rational utility-maximizing machines.",
    keyEntities: ["System 1 & System 2", "Cognitive Heuristics", "Loss Aversion", "Daniel Kahneman", "Behavioral Economics"]
  },
  {
    id: "fb-11",
    title: "Wisdom Briefing: Will & Ariel Durant’s 'The Lessons of History' on Macro-Geopolitical Cycles",
    source: "Timeless Archives",
    url: "https://www.historical-humanities.org/durant-lessons-of-history-digest",
    publishedAt: "2026-05-23T03:30:00Z",
    category: "wisdom",
    readTime: "7 mins",
    importanceScore: 94,
    summaryPoints: [
      "Geography, biology, and character are the fundamental parameters under which historical developments repeat across centuries.",
      "Wealth concentration is natural and inevitable, followed by periodic moral or political redistributions, alternating between reform and revolution.",
      "Technological progress merely alters the acceleration of human means, while human motives and psychological instincts remain constant."
    ],
    whyItMatters: "Condensing 10,000 years of human history into core axioms, the Durants trace how civilizations rise and decay. This provides an indispensable lens to interpret today's tech-clashes and geopolitical movements as recurring seasonal tides.",
    backgroundContext: "Compiled after writing their monumental 11-volume 'The Story of Civilization', the Pulitzer Prize-winning historians sought to synthesize repeating socioeconomic patterns of human collective behavior across ages.",
    keyEntities: ["Will Durant", "Socioeconomic Cycles", "Civilizational Sieve", "Biological Parameters of History"]
  },
  {
    id: "fb-12",
    title: "Wisdom Briefing: Marcus Aurelius's 'Meditations' on Crisis Leadership & Cognitive Filtering",
    source: "Philosophy Classics",
    url: "https://www.stoic-humanities-press.org/marcus-aurelius-meditations-emperors-brief",
    publishedAt: "2026-05-23T02:00:00Z",
    category: "wisdom",
    readTime: "6 mins",
    importanceScore: 92,
    summaryPoints: [
      "Control resides strictly within your rational faculty (hegemonikon)—not in external events. Recognize this, and you find unbreakable strength.",
      "The obstacle in the path becomes the path. Every setback contains a direct opportunity to practice a corresponding virtue.",
      "Universal cooperation is the natural state. Anger and resentment towards others violates the interconnected structure of human destiny."
    ],
    whyItMatters: "Written inside military camps during the Antonine Plague, these private journals serve as the ultimate handbook for maintaining emotional stability and absolute mental clarity under macro crisis scenarios.",
    backgroundContext: "Marcus Aurelius was the Emperor of Rome at its peak. He did not write his journals for commercial publication, but as private daily cognitive exercises of Stoic practice while leading Rome through pandemics and wars.",
    keyEntities: ["Marcus Aurelius", "Hegemonikon", "Stoicism", "Crisis Management", "Obstacle is the Way"]
  }
];
