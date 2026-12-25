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
    auth: {
      salt: 'dockfolio-studio-v1',
      hash: '',
      defaultHint: 'demo1234',
      isDefault: true
    },
    site: {
      brand: 'alex rivera',
      role: 'portfolio · 2026',
      cursorLabel: 'cover 👋',
      heroSubtitle:
        'selected design, visual stories, and digital projects — curated into an interactive, editable portfolio.',
      heroPrimaryCta: 'table of contents',
      heroSecondaryCta: 'view works',
      availabilityText: 'portfolio edition 2026',
      availabilityOnline: true,
      kaomoji: '(•‿•)',
      email: 'hello@yourdomain.com',
      location: 'bengaluru · ist',
      workType: 'personal portfolio',
      replyTime: 'replies in ~48h',
      copyright: '© 2026 alex rivera',
      accentBlue: '#2b7bf4',
      accentYellow: '#ffe266',
      footerNote: 'published via github pages',
      theme: {
        preset: 'dockfolio',
        bg: '#f3f3f1',
        surface: '#ffffff',
        ink: '#111111',
        muted: '#6b6b6b',
        fontFamily: 'sans',
        radius: 14,
        dotGrid: true,
        rainbowFooter: true,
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
        title: 'poster-02.png',
        image: svgArt('#f4e7ff', '#d6e7ff', '#2b7bf4', 'soundwave', 'visual identity · 2026', 'poster'),
        link: 'project.html?slug=soundwave',
        x: 4,
        y: 12,
        rotate: -4,
        width: 215
      },
      {
        id: 'desk-2',
        type: 'window',
        title: 'kuro-boxes.jpg',
        image: svgArt('#e9f5ee', '#d8f0e2', '#1f8a5b', 'kuro tea', 'packaging · 2026', 'circles'),
        link: 'project.html?slug=kuro-tea',
        x: 74,
        y: 10,
        rotate: 3.5,
        width: 225
      },
      {
        id: 'desk-3',
        type: 'window',
        title: 'issue-04.psd',
        image: svgArt('#fff4d6', '#ffe0b2', '#e07a00', 'monograph', 'editorial · 2025', 'editorial'),
        link: 'project.html?slug=monograph',
        x: 7,
        y: 57,
        rotate: 2.5,
        width: 205
      },
      {
        id: 'desk-4',
        type: 'window',
        title: 'me.heic',
        image: svgArt('#edf2fb', '#d6e7ff', '#2b7bf4', 'hello :)', 'about me', 'portrait'),
        link: 'about.html',
        x: 76,
        y: 56,
        rotate: -3,
        width: 195
      },
      {
        id: 'desk-5',
        type: 'folder',
        title: 'about',
        link: 'about.html',
        x: 20,
        y: 34,
        rotate: -1
      },
      {
        id: 'desk-6',
        type: 'folder',
        title: 'contents',
        link: 'contents.html',
        x: 68,
        y: 36,
        rotate: 1.5
      },
      {
        id: 'desk-7',
        type: 'sticker',
        title: 'HELLO',
        subtitle: 'portfolio of',
        name: 'alex :)',
        link: 'about.html',
        x: 23,
        y: 73,
        rotate: -5
      },
      {
        id: 'desk-8',
        type: 'swatch',
        title: 'index 01–06',
        subtitle: 'open contents',
        color: '#2b7bf4',
        link: 'contents.html',
        x: 67,
        y: 72,
        rotate: 4
      },
      {
        id: 'desk-9',
        type: 'window',
        title: 'zine-spread.tiff',
        image: svgArt('#fff0f6', '#ffd6e7', '#db2777', 'spreads', 'editorial archive', 'editorial'),
        link: 'project.html?slug=monograph',
        x: 34,
        y: 5,
        rotate: -2,
        width: 190,
        anim: 'float'
      },
      {
        id: 'desk-10',
        type: 'window',
        title: 'gridly-ui.fig',
        image: svgArt('#eef3ff', '#cfe0ff', '#2b7bf4', 'gridly', 'ui kit & tokens', 'grid'),
        link: 'project.html?slug=gridly',
        x: 52,
        y: 74,
        rotate: -2.5,
        width: 185
      },
      {
        id: 'desk-11',
        type: 'shape',
        title: 'sparkle',
        shape: 'star',
        color: '#ffe266',
        stroke: '#111111',
        strokeWidth: 4,
        size: 86,
        text: '2026',
        textColor: '#111111',
        link: 'contents.html',
        x: 58,
        y: 9,
        rotate: 12,
        anim: 'spin-burst'
      },
      {
        id: 'desk-12',
        type: 'shape',
        title: 'dot',
        shape: 'circle',
        color: '#2b7bf4',
        stroke: '#111111',
        strokeWidth: 0,
        size: 70,
        text: 'HI',
        textColor: '#ffffff',
        link: 'contact.html',
        x: 39,
        y: 78,
        rotate: -8,
        anim: 'wiggle-hover'
      }
    ],
    about: {
      badge: 'about me',
      pageTitle: 'a little bit about me',
      timelineHeading: 'timeline & background',
      timelineSubtitle: 'places i’ve learned, designed, and built things.',
      heading: "hi, i'm alex. welcome to my portfolio.",
      photoFilename: 'photo-booth-001.jpg',
      photo: portraitArt('#edf2fb', '#d6e7ff', '#2b7bf4', 'alex rivera', 'click to upload photo in edit mode'),
      paragraphs: [
        "i'm a designer and creative builder focused on visual systems, digital storytelling, and clean interactive websites.",
        'this portfolio brings together a curated archive of my favorite work — from brand identities and packaging to editorial books and web experiments.',
        'browse through the table of contents below to jump into any work, or reach out at the end if you would like to connect.'
      ],
      skills: [
        'brand identity',
        'web design',
        'html / css / js',
        'design systems',
        'packaging',
        'editorial layout',
        'prototyping',
        'art direction'
      ],
      experience: [
        { role: 'independent designer', place: 'personal practice', period: '2024 — now' },
        { role: 'senior product designer', place: 'brightline labs', period: '2022 — 2024' },
        { role: 'visual designer', place: 'paper & pixel', period: '2020 — 2022' }
      ]
    },
    contents: {
      badge: 'index · works',
      pageBadge: 'index · navigation',
      heading: 'table of contents',
      intro: 'a clean numbered index of every work in this portfolio.',
      statusText: '4 works · editable in master studio',
      noteText: 'click any row to open case study',
      items: [
        {
          id: 'toc-1',
          num: '01',
          title: 'kuro tea',
          category: 'identity · packaging',
          year: '2026',
          summary: 'a quiet tea brand built for slow morning rituals',
          link: 'project.html?slug=kuro-tea'
        },
        {
          id: 'toc-2',
          num: '02',
          title: 'soundwave',
          category: 'posters · web',
          year: '2026',
          summary: 'music festival identity, kinetic posters & stage visuals',
          link: 'project.html?slug=soundwave'
        },
        {
          id: 'toc-3',
          num: '03',
          title: 'gridly studio',
          category: 'ui/ux · systems',
          year: '2025',
          summary: 'lightweight modular design system for small teams',
          link: 'project.html?slug=gridly'
        },
        {
          id: 'toc-4',
          num: '04',
          title: 'monograph 04',
          category: 'editorial · print',
          year: '2025',
          summary: '128-page independent quarterly print zine',
          link: 'project.html?slug=monograph'
        }
      ]
    },
    worksPage: {
      badge: 'archive · works',
      pageBadge: 'archive · works',
      heading: 'selected works',
      subtitle: 'hover any work in edit mode to duplicate, reorder, edit or delete.',
      pageSubtitle: 'browse case studies by category, or edit/duplicate right in place.'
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
        { id: 'cta-1', label: 'hello@yourdomain.com', url: 'mailto:hello@yourdomain.com', style: 'primary' },
        { id: 'cta-2', label: 'open contact page →', url: 'contact.html', style: 'secondary' }
      ],
      socialLinks: [
        { id: 'soc-1', platform: 'instagram', label: 'Instagram', url: 'https://instagram.com' },
        { id: 'soc-2', platform: 'linkedin', label: 'LinkedIn', url: 'https://linkedin.com' },
        { id: 'soc-3', platform: 'github', label: 'GitHub', url: 'https://github.com' },
        { id: 'soc-4', platform: 'youtube', label: 'YouTube', url: 'https://youtube.com' }
      ]
    },
    messages: []
  };
})();
