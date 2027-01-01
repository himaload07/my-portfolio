/* ============================================================================
   dockfolio studio — pure portfolio data & master auth config
   ----------------------------------------------------------------------------
   Portfolio Flow:
     1. Cover / Home (index.html)
     2. About Me (about.html)
     3. Table of Contents (contents.html)
     4. Works & Case Studies (work.html / project.html)
     5. CTA & Contact (contact.html)

   Default Master Password (change right after signing in!):
     demo1234

   GitHub Publishing:
   - Edit in admin.html and click "publish to github" (after connecting your
     repo & personal access token in security & github) OR click "save data.js"
     and commit it directly on GitHub.
   ========================================================================== */

(function () {
  function escXml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function svgArt(bg1, bg2, accent, title, subtitle, shape) {
    var safeTitle = escXml(title);
    var safeSub = escXml(subtitle);
    var shapes = {
      circles:
        '<circle cx="620" cy="180" r="170" fill="' + accent + '" opacity="0.22"/>' +
        '<circle cx="240" cy="430" r="220" fill="' + accent + '" opacity="0.14"/>' +
        '<circle cx="480" cy="310" r="88" fill="#ffffff" opacity="0.72"/>',
      poster:
        '<rect x="64" y="64" width="290" height="472" rx="18" fill="' + accent + '" opacity="0.16"/>' +
        '<rect x="382" y="64" width="454" height="220" rx="18" fill="#111111" opacity="0.08"/>' +
        '<circle cx="610" cy="410" r="118" fill="' + accent + '" opacity="0.28"/>',
      grid:
        '<rect x="70" y="70" width="220" height="220" rx="22" fill="#ffffff" opacity="0.75"/>' +
        '<rect x="315" y="70" width="220" height="220" rx="22" fill="' + accent + '" opacity="0.28"/>' +
        '<rect x="560" y="70" width="270" height="460" rx="22" fill="#111111" opacity="0.09"/>' +
        '<rect x="70" y="315" width="465" height="215" rx="22" fill="#ffffff" opacity="0.6"/>',
      editorial:
        '<rect x="90" y="76" width="350" height="448" rx="12" fill="#ffffff" opacity="0.9"/>' +
        '<rect x="460" y="76" width="350" height="448" rx="12" fill="#ffffff" opacity="0.78"/>' +
        '<rect x="128" y="130" width="180" height="18" rx="9" fill="' + accent + '" opacity="0.8"/>' +
        '<rect x="128" y="170" width="260" height="12" rx="6" fill="#111111" opacity="0.16"/>' +
        '<rect x="128" y="196" width="220" height="12" rx="6" fill="#111111" opacity="0.12"/>' +
        '<circle cx="635" cy="300" r="105" fill="' + accent + '" opacity="0.24"/>',
      portrait:
        '<circle cx="450" cy="240" r="120" fill="#ffffff" opacity="0.85"/>' +
        '<path d="M260 560c20-115 95-180 190-180s170 65 190 180z" fill="' + accent + '" opacity="0.26"/>' +
        '<rect x="330" y="200" width="240" height="14" rx="7" fill="#111111" opacity="0.08"/>'
    };
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="' + bg1 + '"/>' +
      '<stop offset="100%" stop-color="' + bg2 + '"/>' +
      '</linearGradient></defs>' +
      '<rect width="900" height="600" fill="url(#g)"/>' +
      (shapes[shape] || shapes.circles) +
      '<text x="72" y="510" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="60" font-weight="700" letter-spacing="-2" fill="#111111" opacity="0.88">' +
      safeTitle +
      '</text>' +
      '<text x="74" y="550" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="24" font-weight="500" fill="#111111" opacity="0.52">' +
      safeSub +
      '</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function portraitArt(bg1, bg2, accent, title, subtitle) {
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750" width="600" height="750">' +
      '<defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="' + bg1 + '"/>' +
      '<stop offset="100%" stop-color="' + bg2 + '"/>' +
      '</linearGradient></defs>' +
      '<rect width="600" height="750" fill="url(#pg)"/>' +
      '<circle cx="300" cy="285" r="115" fill="#ffffff" opacity="0.88"/>' +
      '<path d="M105 640c24-135 98-205 195-205s171 70 195 205z" fill="' + accent + '" opacity="0.24"/>' +
      '<text x="300" y="655" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="48" font-weight="700" letter-spacing="-1.5" fill="#111111" opacity="0.88">' +
      escXml(title) +
      '</text>' +
      '<text x="300" y="695" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="20" font-weight="500" fill="#111111" opacity="0.55">' +
      escXml(subtitle) +
      '</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  window.DEFAULT_PORTFOLIO_DATA = {
    schemaVersion: 2,
    publishedAt: '2026-12-30T10:00:00.000Z',
    auth: {
      salt: 'dockfolio-studio-v1',
      hash: '',
      defaultHint: 'demo1234',
      isDefault: true
    },
    site: {
      brand: 'HIMAL OAD',
      logoUrl: 'logo.png',
      logoMode: 'image',
      logoHeight: 28,
      role: 'visual designer',
      subRole: 'Video Editor & Graphic Designer',
      cursorLabel: 'pune, in',
      heroSubtitle:
        'Video editing, brand identities, commercial ads & AI-assisted visuals — crafted with Adobe Creative Suite and modern creative tools.',
      availabilityText: 'open for work · 2026',
      availabilityOnline: true,
      email: 'himaload07@gmail.com',
      location: 'Sadashiv Peth, Pune',
      workType: 'video editor & graphic designer',
      replyTime: 'replies fast',
      copyright: '© 2026 himal oad',
      accentBlue: '#0f2138',
      accentYellow: '#f2ac28',
      footerNote: 'video · design · ai visuals',
      showreel: {
        badge: 'featured reel · 2026',
        heading: 'watch my showreel',
        subtitle: 'a quick highlight of my video editing, motion graphics & AI-assisted commercial work.',
        filename: 'himal-oad-showreel-2026.mp4',
        caption: 'featured showreel · autoplay + loop ready (click ✎ to paste link)',
        videoUrl: '',
        autoplayLoop: true
      },
      music: {
        autoplay: true,
        defaultSynthEnabled: false,
        urls: []
      },
      theme: {
        preset: 'himal',
        bg: '#f6f5f1',
        surface: '#ffffff',
        ink: '#0f2138',
        muted: '#516072',
        accentBlue: '#0f2138',
        accentYellow: '#f2ac28',
        fontFamily: 'sans',
        radius: 14,
        dotGrid: true,
        rainbowFooter: false,
        footerBg: { mode: 'none' },
        uppercaseLabels: false,
        pageAnim: 'slide-up',
        animSpeed: 'normal'
      }
    },
    customBlocks: [],
    desktopItems: [
      {
        id: 'desk-1',
        type: 'window',
        title: 'showreel.mp4',
        image: svgArt('#edf2f7', '#dce6f2', '#0f2138', 'showreel', 'video editing · 2026', 'poster'),
        link: '#showreel',
        x: 5,
        y: 12,
        rotate: -3.5,
        width: 220
      },
      {
        id: 'desk-2',
        type: 'window',
        title: 'kuro-boxes.jpg',
        image: svgArt('#fff8e6', '#fde9b4', '#f2ac28', 'kuro tea', 'brand & packaging', 'circles'),
        link: 'project.html?slug=kuro-tea',
        x: 74,
        y: 11,
        rotate: 3,
        width: 220
      },
      {
        id: 'desk-3',
        type: 'folder',
        title: 'about',
        link: 'about.html',
        x: 11,
        y: 52,
        rotate: -1.5
      },
      {
        id: 'desk-4',
        type: 'folder',
        title: 'works',
        link: 'work.html',
        x: 80,
        y: 52,
        rotate: 1.5
      }
    ],
    about: {
      badge: 'about me',
      pageTitle: 'a little bit about me',
      timelineHeading: 'timeline & background',
      timelineSubtitle: 'places i’ve learned, designed, and built things.',
      heading: 'Hi, I’m Himal Oad.',
      photoFilename: 'himal-oad.jpg',
      photo: 'portrait.jpg',
      paragraphs: [
        'I am a passionate Video Editor and Graphic Designer with 1.5 years of professional experience. I specialize in creating engaging visual content, brand identities, commercial videos, and social media creatives.',
        'Along with expertise in Adobe Photoshop, Illustrator, Premiere Pro, and After Effects, I also work with advanced AI image and video generation tools — including ChatGPT, Gemini, Agentic AI, Runway ML, and HeyGen — to combine creativity and technology for high-impact visuals.'
      ],
      skills: [
        'Video Editing',
        'Graphic Design',
        'Motion Graphics & VFX',
        'AI Video Generation & Editing',
        'Advanced AI Image Generation',
        'Infographics',
        'Layout & Composition',
        'After Effects',
        'Premiere Pro',
        'Illustrator',
        'Photoshop',
        'InDesign',
        'ChatGPT',
        'Gemini',
        'Agentic AI',
        'Runway ML',
        'HeyGen'
      ],
      experienceHeading: 'work experience',
      experienceSubtitle: 'roles and practical hands-on experience.',
      experience: [
        {
          role: 'Visual Designer & Video Editor',
          place: 'Collabnify',
          period: 'Aug 2026 — Dec 2026',
          note: 'Created brand-aligned visual content, videos, and creative design assets at Collabnify.'
        },
        {
          role: 'Freelance Video Editor & Graphic Designer',
          place: 'Freelance / Independent',
          period: 'Aug 2023 — Present',
          note: 'Partnering with clients on promotional videos, social media creatives, posters, branding, and AI-assisted production.'
        },
        {
          role: 'Junior Graphic Designer & Video Editor',
          place: 'Maciej India Pvt. Ltd.',
          period: 'Feb 2025 — Jul 2026',
          note: 'Spearheaded professional video editing and graphic design projects for commercial clients using AI video and image workflows.'
        },
        {
          role: 'Internship · Video Editing & Graphic Design',
          place: 'PIIDM',
          period: 'Jul 2024 — Dec 2024',
          note: 'Created social media posts, promotional videos, and marketing materials using Adobe Photoshop, Illustrator, Premiere Pro, and After Effects across client assignments.'
        }
      ],
      educationHeading: 'education & certifications',
      educationSubtitle: 'academic background and specialized training.',
      education: [
        {
          role: 'Bachelor of Arts (Pursuing)',
          place: 'Yashwantrao Chavan Maharashtra Open University (YCMOU)',
          period: '2025 — 2028',
          note: 'Currently pursuing undergraduate studies alongside full-time creative work.'
        },
        {
          role: 'Certification · Video Editing & Graphic Design',
          place: 'PIIDM Training Institute',
          period: '2024',
          note: 'Hands-on training in Adobe Creative Suite, commercial editing, and visual communication.'
        },
        {
          role: 'Diploma in Mechanical Engineering',
          place: 'Government Polytechnic Pune',
          period: '2021 — 2023',
          note: 'Strong analytical and structured problem-solving foundation.'
        }
      ]
    },
    contents: {
      badge: 'index · 07 chapters',
      pageBadge: 'index · navigation',
      heading: 'table of contents',
      intro: 'seven focused chapters — click any row to jump directly into that showcase.',
      statusText: '7 chapters · macOS portfolio archive',
      noteText: 'click any chapter to open works',
      items: [
        {
          id: 'toc-1',
          num: '01',
          title: 'AI Product Videos',
          category: 'video · AI',
          year: '2026',
          summary: 'Product promos, storytelling reels & AI-assisted films',
          link: 'work.html?tag=AI+Product+Videos'
        },
        {
          id: 'toc-2',
          num: '02',
          title: 'Motion Graphics & Animation',
          category: 'motion · reels',
          year: '2026',
          summary: 'Logo reveals, event films, display loops & kinetic stories',
          link: 'work.html?tag=Motion+Graphics'
        },
        {
          id: 'toc-3',
          num: '03',
          title: 'UGC & AI Video Content',
          category: 'ugc · reels',
          year: '2026',
          summary: 'Creator-style reels, ASMR cuts & live Instagram edits',
          link: 'work.html?tag=UGC'
        },
        {
          id: 'toc-4',
          num: '04',
          title: 'Social Media Creatives & Posters',
          category: 'posters · social',
          year: '2026',
          summary: 'Topical posts, festive editions & scroll-stopping key visuals',
          link: 'work.html?tag=Social+Media'
        },
        {
          id: 'toc-5',
          num: '05',
          title: 'Advertising & Marketing Creatives',
          category: 'ads · carousels',
          year: '2026',
          summary: 'Performance ads & multi-slide B2B carousel decks',
          link: 'work.html?tag=Advertising'
        },
        {
          id: 'toc-6',
          num: '06',
          title: 'Brand Aesthetics & Visual Identity',
          category: 'branding · identity',
          year: '2026',
          summary: 'Editorial series, cohesive palettes & visual systems',
          link: 'work.html?tag=Brand+Aesthetics'
        },
        {
          id: 'toc-7',
          num: '07',
          title: 'Logo Design',
          category: 'logofolio · mockups',
          year: '2026',
          summary: 'Logofolio: concepts, hand sketches & realistic brand mockups',
          link: 'work.html?tag=Logo+Design'
        }
      ]
    },
    worksPage: {
      badge: 'archive · works',
      pageBadge: 'archive · works',
      heading: 'selected works',
      subtitle: 'hover any work in edit mode to duplicate, reorder, edit or delete.',
      pageSubtitle: 'browse videos, reels, creatives, PDF decks & case studies by chapter.',
      categories: [
        'AI Product Videos',
        'Motion Graphics & Animation',
        'UGC & AI Video Content',
        'Social Media Creatives & Posters',
        'Advertising & Marketing Creatives',
        'Brand Aesthetics & Visual Identity',
        'Logo Design'
      ]
    },
    projects: [
      {
        id: 'proj-kuro',
        slug: 'kuro-tea',
        name: 'kuro tea',
        filename: 'kuro-boxes-final.jpg',
        tagline: 'a tea brand that whispers',
        summary:
          'quiet packaging, tactile paper stocks, and a calm web storefront built for slow morning rituals.',
        tags: ['identity', 'packaging', '2026'],
        year: '2026',
        client: 'kuro botanicals',
        role: 'brand & packaging design',
        cover: svgArt('#e9f5ee', '#d8f0e2', '#1f8a5b', 'kuro tea', 'identity · packaging · 2026', 'circles'),
        gallery: [
          svgArt('#f1faf4', '#dcefe3', '#1f8a5b', 'tins & boxes', 'system overview', 'grid'),
          svgArt('#e6f2ec', '#d0e8dd', '#115e3f', 'brew guide', 'print insert', 'editorial')
        ],
        story: {
          brief:
            'kuro wanted their loose-leaf tea collection to feel like a calm break from loud supermarket aisles. the brief was simple: soft edges, zero clutter, and recyclable cartons worth keeping on a shelf.',
          made:
            'i created a restrained wordmark, muted botanical palette, custom embossed tea tins, and a responsive editorial landing page with quiet motion and clear brewing notes.',
          outcome:
            'the launch batch sold out in three weeks and landed on four independent design journals across asia and europe.'
        }
      },
      {
        id: 'proj-soundwave',
        slug: 'soundwave',
        name: 'soundwave',
        filename: 'poster-02.png',
        tagline: 'music festival identity in motion',
        summary:
          'kinetic posters, stage visuals, and ticket microsite for a two-day independent electronic festival.',
        tags: ['posters', 'web', '2026'],
        year: '2026',
        client: 'soundwave collective',
        role: 'art direction & web',
        cover: svgArt('#f4e7ff', '#d6e7ff', '#2b7bf4', 'soundwave', 'posters · web · 2026', 'poster'),
        gallery: [
          svgArt('#e8efff', '#cddfff', '#2b7bf4', 'stage screens', 'motion system', 'grid'),
          svgArt('#f8e8ff', '#e4d5ff', '#7c3aed', 'street posters', 'print series', 'poster')
        ],
        story: {
          brief:
            'the collective needed a flexible visual system that worked equally well on wheat-pasted street posters, wristbands, and phone screens during the festival weekend.',
          made:
            'we paired bold lowercase typography with modular color blocks, variable wave graphics, and a fast schedule website optimized for one-handed mobile browsing.',
          outcome:
            'over 4,200 tickets sold ahead of doors opening, with the poster set reprinted twice as collector editions.'
        }
      },
      {
        id: 'proj-gridly',
        slug: 'gridly',
        name: 'gridly studio',
        filename: 'gridly-system.fig',
        tagline: 'modular design system for small teams',
        summary:
          'a lightweight component library, documentation hub, and starter kit built so teams can ship cleanly.',
        tags: ['ui/ux', 'systems', '2025'],
        year: '2025',
        client: 'gridly labs',
        role: 'product design',
        cover: svgArt('#eef3ff', '#dbe6ff', '#2b7bf4', 'gridly', 'ui/ux · systems · 2025', 'grid'),
        gallery: [
          svgArt('#f4f6fb', '#dfe7f7', '#2b7bf4', 'tokens', 'color & type scale', 'grid'),
          svgArt('#edf2ff', '#d6e1ff', '#1d4ed8', 'components', 'cards & controls', 'circles')
        ],
        story: {
          brief:
            'gridly’s engineering team was spending too much time reinventing modals, tables, and form states across three separate products.',
          made:
            'i audited every existing view, consolidated tokens into a single clean spec, and delivered 60+ accessible components in figma and vanilla css.',
          outcome:
            'feature handoff time dropped by nearly half, and new designers now ramp up in a single afternoon.'
        }
      },
      {
        id: 'proj-monograph',
        slug: 'monograph',
        name: 'monograph 04',
        filename: 'issue-04-spread.tiff',
        tagline: 'a print magazine about everyday craft',
        summary:
          'editorial direction, grid layout, and custom photo essays for a 128-page independent quarterly zine.',
        tags: ['editorial', 'print', '2025'],
        year: '2025',
        client: 'self-published',
        role: 'editor & designer',
        cover: svgArt('#fff4d6', '#ffe0b2', '#e07a00', 'monograph 04', 'editorial · print · 2025', 'editorial'),
        gallery: [
          svgArt('#fff8e6', '#ffebc2', '#d97706', 'spreads', '128 pages', 'editorial'),
          svgArt('#fef3dc', '#fbd8a8', '#b45309', 'type study', 'paper texture', 'poster')
        ],
        story: {
          brief:
            'issue 04 explores the desks, sketchbooks, and tiny routines of indie makers working out of apartments and neighborhood studios.',
          made:
            'designed on an asymmetric 12-column grid with uncoated cream stock, generous margins, and a pull-out risograph poster tucked into the centerfold.',
          outcome:
            'stocked in 18 bookshops and sold 900 copies during the initial print run.'
        }
      }
    ],
    contact: {
      ctaEyebrow: 'say hello',
      headlinePrefix: "let's connect",
      highlightWord: 'and build',
      headlineSuffix: 'together',
      intro:
        'thanks for browsing my portfolio. drop a message below, say hello by email, or follow my latest experiments.',
      socialLabel: 'instagram ↗',
      socialUrl: 'https://instagram.com',
      cvLabel: 'download cv',
      cvUrl: '#',
      extraLinks: [
        { label: 'github ↗', url: 'https://github.com' },
        { label: 'linkedin ↗', url: 'https://linkedin.com' }
      ],
      ctaButtons: [
        { id: 'cta-1', label: 'himaload07@gmail.com', url: 'mailto:himaload07@gmail.com', style: 'primary' },
        { id: 'cta-2', label: 'show in Behance ↗', url: 'https://www.behance.net/himaload07', style: 'secondary' },
        { id: 'cta-3', label: 'open contact page →', url: 'contact.html', style: 'secondary' }
      ],
      socialLinks: [
        { id: 'soc-1', platform: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/himaload07/' },
        { id: 'soc-2', platform: 'behance', label: 'Behance', url: 'https://www.behance.net/himaload07' },
        { id: 'soc-5', platform: 'instagram', label: 'Instagram', url: 'https://instagram.com/' },
        { id: 'soc-6', platform: 'youtube', label: 'YouTube', url: 'https://youtube.com/' },
        { id: 'soc-3', platform: 'whatsapp', label: 'WhatsApp', url: 'https://wa.me/918806037904' },
        { id: 'soc-4', platform: 'email', label: 'Email', url: 'mailto:himaload07@gmail.com' }
      ]
    },
    messages: []
  };
})();
