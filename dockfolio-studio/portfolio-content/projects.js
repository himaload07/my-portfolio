/* ============================================================================
   dockfolio studio — SEPARATE USER CONTENT VAULT (portfolio-content/projects.js)
   ----------------------------------------------------------------------------
   SAFE TO KEEP FOREVER:
   - When you update index.html, app.js, admin.js, styles.css, or data.js,
     DO NOT delete or overwrite the portfolio-content/ folder!
   - All your projects, saved templates, photo paths (portfolio-content/photos/),
     and video paths (portfolio-content/videos/) live right here.
   - Use Master Studio (admin.html) → Works or Security & GitHub to rewrite
     this file directly on GitHub without deleting old files.
   ========================================================================== */

window.USER_PORTFOLIO_CONTENT = {
  schemaVersion: 1,
  vaultUpdatedAt: '',
  // When you save or publish projects from Master Studio, they are written here
  // (null = fall back cleanly to starter projects in data.js until you save).
  projects: null,
  // Reusable project templates saved in Master Studio (also exportable into portfolio-content/templates/)
  templates: [
    {
      id: 'tpl-video-edit',
      name: 'Video Edit / Reel Case Study',
      tags: ['video editing', 'premiere pro', 'after effects'],
      role: 'video editor',
      client: 'client / brand',
      tagline: 'high-retention commercial video edit',
      summary: 'short overview of the edit goal, pacing, sound design, and color grade.',
      videoUrl: 'portfolio-content/videos/sample-reel.mp4',
      story: {
        brief: 'what was the client goal, target audience, and delivery format?',
        made: 'editing workflow, pacing, motion graphics, sound design, and color grade.',
        outcome: 'views, engagement, conversions, or client feedback.'
      }
    },
    {
      id: 'tpl-graphic-brand',
      name: 'Brand & Graphic Design Case Study',
      tags: ['graphic design', 'branding', 'illustrator'],
      role: 'graphic designer',
      client: 'client / brand',
      tagline: 'clean visual identity & campaign creatives',
      summary: 'brief summary of the brand direction, typography, color system, and deliverables.',
      videoUrl: '',
      story: {
        brief: 'what problem or visual identity need started this project?',
        made: 'logo system, typography, social creatives, posters, or ad designs.',
        outcome: 'final campaign launch and brand impact.'
      }
    }
  ],
  // Optional overrides kept safe across base data.js updates:
  aboutOverride: null,
  contactOverride: null
};
