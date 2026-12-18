import type { ProjectData, ProjectGroupId, ProjectStatus } from '@/types'
import type { Languages } from '@/i18n/ui'

type Localized = { en: string, it: string }

type ProjectEntry = {
    group: ProjectGroupId
    text: string
    description: Localized
    icon: string
    href: string
    status?: ProjectStatus
    /** Year the project started and year of its last commit (cemetery only). */
    years?: [number, number]
}

const gh = (repo: string) => `https://github.com/${repo}`

/** Order of the groups on the page. Stale and cemetery always close the page. */
const groupOrder: ProjectGroupId[] = [
    'control',
    'agents',
    'services',
    'hardware',
    'experiments',
    'games',
    'reading',
    'community',
    'stale',
    'cemetery',
]

const projects: ProjectEntry[] = [
    // Taking back control
    {
        group: 'control',
        text: 'revoco',
        description: {
            en: 'Get your data out of Google Drive, Photos and friends, from a Go TUI. Installs with Homebrew or Scoop.',
            it: 'Porta i tuoi dati fuori da Google Drive, Foto e simili, da una TUI in Go. Si installa con Homebrew o Scoop.',
        },
        icon: 'i-ri-door-open-line',
        href: gh('fulgidus/revoco'),
        status: 'backburner',
    },
    {
        group: 'control',
        text: 'whoseware',
        description: {
            en: 'Who owns, leads or funds the software you run? A Zig CLI, on the AUR with a hook that checks every upgrade.',
            it: 'Chi possiede, guida o finanzia il software che usi? Una CLI in Zig, su AUR con un hook che controlla ogni aggiornamento.',
        },
        icon: 'i-ri-search-eye-line',
        href: gh('fulgidus/whoseware'),
    },
    {
        group: 'control',
        text: 'jerkarchy',
        description: {
            en: 'A sway desktop for Arch built in one evening for $0, to ask what $15.5 million actually buys.',
            it: 'Un desktop sway per Arch fatto in una sera a costo zero, per chiedersi cosa comprino davvero 15,5 milioni di dollari.',
        },
        icon: 'i-ri-terminal-box-line',
        href: gh('fulgidus/jerkarchy'),
        status: 'backburner',
    },
    {
        group: 'control',
        text: 'libreseed',
        description: {
            en: 'A decentralized package registry over BitTorrent and DHT, with an npm gateway as a proof of concept.',
            it: 'Un registry di pacchetti decentralizzato su BitTorrent e DHT, con un gateway npm come prova di concetto.',
        },
        icon: 'i-ri-seedling-line',
        href: gh('fulgidus/libreseed'),
        status: 'backburner',
    },

    // Coding agent tools
    {
        group: 'agents',
        text: 'wombo-combo',
        description: {
            en: 'Orchestrates several coding agents to build features in parallel.',
            it: 'Orchestra più agenti di coding per sviluppare feature in parallelo.',
        },
        icon: 'i-ri-git-branch-line',
        href: gh('fulgidus/wombo-combo'),
    },

    // Small services and CLIs
    {
        group: 'services',
        text: 'quotez',
        description: {
            en: 'A tiny Zig nanoservice for Quote of the Day (RFC 865) over TCP and UDP, shipped as a static binary in a scratch container.',
            it: 'Un nanoservizio Zig per il Quote of the Day (RFC 865) su TCP e UDP, distribuito come binario statico in un container scratch.',
        },
        icon: 'i-ri-double-quotes-l',
        href: gh('f-pd/quotez'),
    },
    {
        group: 'services',
        text: 'shorter',
        description: {
            en: 'Hunts very short domains that are still free, like ha.mr. A single Python script.',
            it: 'Cerca domini cortissimi ancora liberi, come ha.mr. Un solo script Python.',
        },
        icon: 'i-ri-link',
        href: gh('fulgidus/shorter'),
    },

    // Hardware and embedded
    {
        group: 'hardware',
        text: 'nixos-a733',
        description: {
            en: 'NixOS for Allwinner A733 boards, starting with the Orange Pi Zero 3W, with kernel and boot chain built from source.',
            it: 'NixOS per le schede Allwinner A733, a partire dall\'Orange Pi Zero 3W, con kernel e boot chain compilati dai sorgenti.',
        },
        icon: 'i-ri-cpu-line',
        href: gh('f-pd/nixos-a733'),
    },
    {
        group: 'hardware',
        text: 'theine',
        description: {
            en: 'Caffeine, but for microcontrollers.',
            it: 'La caffeina, ma per i microcontrollori.',
        },
        icon: 'i-ri-cup-line',
        href: gh('fulgidus/theine'),
        status: 'backburner',
    },

    // Experiments and prototypes
    {
        group: 'experiments',
        text: 'SENSO',
        description: {
            en: 'A voice assistant for financial education that reasons on your real numbers. Born at Punkathon.',
            it: 'Un assistente vocale di educazione finanziaria che ragiona sui tuoi numeri veri. Nato al Punkathon.',
        },
        icon: 'i-ri-mic-line',
        href: gh('fulgidus/senso'),
        status: 'backburner',
    },
    {
        group: 'experiments',
        text: 'Niles',
        description: {
            en: 'Fast alert triage for security teams.',
            it: 'Triage veloce degli alert per i team di sicurezza.',
        },
        icon: 'i-ri-alarm-warning-line',
        href: gh('fulgidus/niles'),
        status: 'backburner',
    },
    {
        group: 'experiments',
        text: 'zlipstream',
        description: {
            en: 'A user-space virtualization layer that exposes transparent virtual formats on top of any filesystem.',
            it: 'Uno strato di virtualizzazione in user-space che espone formati virtuali trasparenti sopra qualsiasi filesystem.',
        },
        icon: 'i-ri-stack-line',
        href: gh('fulgidus/zlipstream'),
        status: 'backburner',
    },
    {
        group: 'experiments',
        text: 'Robo-Dino',
        description: {
            en: 'An interactive neuroevolution simulation built with Rust, WebAssembly, and TypeScript. Watch hundreds of dinosaurs learn to jump over obstacles through evolving neural networks — all rendered in real time with HTML5 Canvas. No frameworks, no backend, just pure AI and pixel survival.',
            it: 'Una simulazione interattiva di neuroevoluzione sviluppata con Rust, WebAssembly e TypeScript. Guarda centinaia di dinosauri imparare a saltare gli ostacoli grazie a reti neurali in continua evoluzione — tutto renderizzato in tempo reale con HTML5 Canvas. Niente framework, niente backend, solo pura intelligenza artificiale e sopravvivenza a pixel.',
        },
        icon: 'i-carbon-machine-learning-model',
        href: gh('fulgidus/robo-dino'),
        status: 'done',
    },

    // Games and challenges
    {
        group: 'games',
        text: '100 Numbers',
        description: {
            en: 'A Zig solver for the puzzle of filling a 10×10 grid with the numbers 1 to 100.',
            it: 'Un solver in Zig per il puzzle che riempie una griglia 10×10 con i numeri da 1 a 100.',
        },
        icon: 'i-ri-grid-line',
        href: gh('fulgidus/100-numbers'),
        status: 'done',
    },
    {
        group: 'games',
        text: 'dynamic_passgate',
        description: {
            en: 'An invite-only gate mod for Luanti, with dynamic per-user passwords and an admin panel.',
            it: 'Una mod per Luanti che fa entrare solo su invito, con password dinamiche per utente e un pannello admin.',
        },
        icon: 'i-ri-door-lock-line',
        href: gh('fulgidus/dynamic_passgate'),
        status: 'done',
    },

    // Reading and archives
    {
        group: 'reading',
        text: 'NASA SP-287',
        description: {
            en: 'A modern recreation of "What made Apollo a success?".',
            it: 'Una ricostruzione moderna di "What made Apollo a success?".',
        },
        icon: 'i-ri-rocket-line',
        href: gh('fulgidus/nasa-sp-287'),
    },
    {
        group: 'reading',
        text: 'Dong & Hopfield 1992',
        description: {
            en: 'A research paper re-read and made easier to carry around.',
            it: 'Un paper riletto e reso più leggibile.',
        },
        icon: 'i-ri-brain-line',
        href: gh('fulgidus/dong-hopfield-1992'),
        status: 'done',
    },

    // Community
    {
        group: 'community',
        text: 'TorinoJS',
        description: {
            en: 'Co-organizer of TorinoJS, a local community in Torino hosting async events about JavaScript, Node.js, IoT, and open source web technologies. We bring developers together to share knowledge, learn from each other, and grow the local tech scene.',
            it: 'Co-organizzatore di TorinoJS, una community torinese che organizza eventi asincroni su JavaScript, Node.js, IoT e tecnologie web open source. Riuniamo sviluppatori per condividere conoscenze, imparare gli uni dagli altri e far crescere la scena tech locale.',
        },
        icon: 'i-ri-team-line',
        href: 'https://torino.js.org',
    },

    // Cemetery
    {
        group: 'cemetery',
        text: 'pi-gsd',
        description: {
            en: 'The get-shit-done workflow, ported to Pi Coding Agent.',
            it: 'Il workflow get-shit-done portato su Pi Coding Agent.',
        },
        icon: 'i-ri-checkbox-multiple-line',
        href: gh('fulgidus/pi-gsd'),
        status: 'dead',
        years: [2026, 2026],
    },
    {
        group: 'cemetery',
        text: 'pi-depo',
        description: {
            en: 'A declarative package manager for Pi: skills, extensions and MCP servers in one kit.yml, synced through a Gist.',
            it: 'Un package manager dichiarativo per Pi: skill, estensioni e server MCP in un kit.yml sincronizzato via Gist.',
        },
        icon: 'i-ri-inbox-archive-line',
        href: gh('fulgidus/pi-depo'),
        status: 'dead',
        years: [2026, 2026],
    },
    {
        group: 'cemetery',
        text: 'ZigNet',
        description: {
            en: 'A hybrid deterministic/stochastic MCP server for Zig coding assistance: completion, error checking and other IDE-like features.',
            it: 'Un server MCP ibrido deterministico/stocastico per assistere su Zig: completamento, controllo errori e altre feature da IDE.',
        },
        icon: 'i-ri-lightbulb-flash-line',
        href: gh('fulgidus/zignet'),
        status: 'dead',
        years: [2025, 2025],
    },
    {
        group: 'cemetery',
        text: 'Advent of Code 2024',
        description: {
            en: 'My solutions to the Advent of Code 2024 puzzles.',
            it: 'Le mie soluzioni ai puzzle dell\'Advent of Code 2024.',
        },
        icon: 'i-carbon-strategy-play',
        href: gh('fulgidus/advent-of-code-2024'),
        status: 'dead',
        years: [2024, 2024],
    },
    {
        group: 'cemetery',
        text: 'Heimdall',
        description: {
            en: 'Real-time localization of amateur radio sources (2m/70cm) from distributed WebSDR receivers, with ML-based triangulation.',
            it: 'Localizzazione in tempo reale di sorgenti radio amatoriali (2m/70cm) da ricevitori WebSDR sparsi, con triangolazione via ML.',
        },
        icon: 'i-ri-radar-line',
        href: gh('fulgidus/heimdall'),
        status: 'dead',
        years: [2025, 2025],
    },
    {
        group: 'cemetery',
        text: 'Verba Volant Scripta Manent (VVSM)',
        description: {
            en: 'POC of how a distributed app (dapp) running on the Tezos Virtual Machine (TVM) can store data securely and consistently with the flexibility required by business users.',
            it: 'POC di come un\'app distribuita (dapp) che gira sulla Tezos Virtual Machine (TVM) può memorizzare dati in modo sicuro e coerente con la flessibilità richiesta dagli utenti aziendali.',
        },
        icon: 'i-ri-bit-coin-line',
        href: 'https://fulgidus.github.io/verba-volant/',
        status: 'dead',
    },
]

/** Every icon used above. UnoCSS does not scan data files, so uno.config.ts safelists these. */
export const projectIcons = [...new Set(projects.map(p => p.icon))]

function build(lang: 'en' | 'it'): ProjectData {
    return groupOrder
        .map(id => ({
            id,
            projects: projects
                .filter(p => p.group === id)
                .map(({ text, description, icon, href, status, years }) => ({
                    text,
                    description: description[lang],
                    icon,
                    href,
                    status,
                    years,
                })),
        }))
        .filter(g => g.projects.length > 0)
}

export const projectDataByLang: Record<Languages, ProjectData> = {
    en: build('en'),
    it: build('it'),
    nl: build('en'), // fallback
}
