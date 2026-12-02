/* ===================================================
   DFLOWAUTOMATION PORTFOLIO — SCRIPT.JS
   Interactive background (canvas), chatbot, forms,
   animations, FAQ, Book-a-Call, Project modal
   =================================================== */

'use strict';

/* =============================================
   1. INTERACTIVE CANVAS BACKGROUND
   (Retained from dflowautomation.com style)
   Particle network with mouse interaction
   ============================================= */
(function initCanvas() {
  const canvas = document.getElementById('bgCanvas');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');

  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width, height, particles, mouse = { x: null, y: null, radius: 180 };
  let animFrameId = null;

  const CONFIG = {
    particleCount: window.innerWidth < 768 ? 45 : 90,
    baseSpeed: 0.35,
    minRadius: 1.5,
    maxRadius: 3.5,
    connectionDist: 130,
    primaryColor: [168, 85, 247],   // purple
    accentColor: [6, 182, 212],    // cyan
    bgColor: [10, 10, 18],
  };

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  function randomBetween(a, b) { return a + Math.random() * (b - a); }

  class Particle {
    constructor() { this.reset(true); }

    reset(init = false) {
      this.x = randomBetween(0, width);
      this.y = init ? randomBetween(0, height) : randomBetween(-20, -5);
      this.vx = randomBetween(-CONFIG.baseSpeed, CONFIG.baseSpeed);
      this.vy = randomBetween(0.1, CONFIG.baseSpeed);
      this.r = randomBetween(CONFIG.minRadius, CONFIG.maxRadius);
      this.life = 0;
      this.maxLife = randomBetween(300, 800);
      // alternate between colors
      this.colorIdx = Math.random() > 0.5 ? 0 : 1;
      this.alpha = randomBetween(0.3, 0.8);
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.life++;

      // Mouse repulsion
      if (mouse.x !== null) {
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < mouse.radius && dist > 0) {
          const force = (mouse.radius - dist) / mouse.radius;
          this.x += (dx / dist) * force * 3;
          this.y += (dy / dist) * force * 3;
        }
      }

      if (this.y > height + 10 || this.x < -50 || this.x > width + 50 || this.life > this.maxLife) {
        this.reset();
      }
    }

    draw() {
      const c = this.colorIdx === 0 ? CONFIG.primaryColor : CONFIG.accentColor;
      const a = this.alpha * Math.min(this.life / 60, 1) * Math.min((this.maxLife - this.life) / 60, 1);
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${a})`;
      ctx.fill();
    }
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONFIG.connectionDist) {
          const opacity = (1 - dist / CONFIG.connectionDist) * 0.25;
          // blend colors
          const ci = a.colorIdx === 0 ? CONFIG.primaryColor : CONFIG.accentColor;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(${ci[0]},${ci[1]},${ci[2]},${opacity})`;
          ctx.lineWidth = 0.7;
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
  }

  function drawBackground() {
    const bg = CONFIG.bgColor;
    ctx.fillStyle = `rgba(${bg[0]},${bg[1]},${bg[2]},0.18)`;
    ctx.fillRect(0, 0, width, height);
  }

  // Glowing ambient orbs
  function drawOrbs() {
    const orbs = [
      { x: width * 0.15, y: height * 0.2, r: 300, color: CONFIG.primaryColor, a: 0.04 },
      { x: width * 0.85, y: height * 0.7, r: 350, color: CONFIG.accentColor, a: 0.04 },
      { x: width * 0.5, y: height * 0.5, r: 200, color: CONFIG.primaryColor, a: 0.025 },
    ];
    orbs.forEach(o => {
      const g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
      g.addColorStop(0, `rgba(${o.color[0]},${o.color[1]},${o.color[2]},${o.a})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    });
  }

  function animate() {
    if (document.hidden || prefersReducedMotion) {
      animFrameId = null;
      return;
    }
    drawBackground();
    drawOrbs();
    particles.forEach(p => { p.update(); p.draw(); });
    drawConnections();
    animFrameId = requestAnimationFrame(animate);
  }

  function init() {
    resize();
    particles = Array.from({ length: CONFIG.particleCount }, () => new Particle());
    if (prefersReducedMotion) {
      drawBackground();
      drawOrbs();
      particles.forEach(p => { p.life = 100; p.draw(); });
      drawConnections();
      return;
    }
    animate();
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !prefersReducedMotion && animFrameId === null) {
      animate();
    } else if (document.hidden && animFrameId !== null) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
  });

  window.addEventListener('resize', () => { resize(); });
  if (!prefersReducedMotion) {
    window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener('mouseleave', () => { mouse.x = null; mouse.y = null; });
    window.addEventListener('touchmove', e => {
      if (e.touches[0]) { mouse.x = e.touches[0].clientX; mouse.y = e.touches[0].clientY; }
    }, { passive: true });
  }

  init();
})();


/* =============================================
   2. NAVBAR — scroll effects + hamburger
   ============================================= */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  window.addEventListener('scroll', () => {
    if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 40);
    const btt = document.getElementById('backToTop');
    if (btt) btt.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open');
    });

    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
      });
    });
  }

  // Active link highlight on scroll
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY + 100;
    sections.forEach(section => {
      if (scrollY >= section.offsetTop && scrollY < section.offsetTop + section.offsetHeight) {
        document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
        const link = document.querySelector(`.nav-links a[href="#${section.id}"], .nav-links a[href="/#${section.id}"]`);
        if (link) link.classList.add('active');
      }
    });
  }, { passive: true });
})();


/* =============================================
   3. TYPING ANIMATION (hero)
   ============================================= */
(function initTyping() {
  const el = document.getElementById('typingText');
  if (!el) return;
  const texts = [
    'Automate. Integrate. Elevate',
    'AI Automation Expert',
    'Workflow Architect',
    'CRM Specialist',
    'n8n Developer',
  ];
  let textIndex = 0, charIndex = 0, deleting = false;
  const SPEED_TYPE = 120, SPEED_DEL = 30, PAUSE = 1800;

  function type() {
    const current = texts[textIndex];
    if (!deleting) {
      el.textContent = current.slice(0, ++charIndex);
      if (charIndex === current.length) {
        deleting = true;
        setTimeout(type, PAUSE);
        return;
      }
    } else {
      el.textContent = current.slice(0, --charIndex);
      if (charIndex === 0) {
        deleting = false;
        textIndex = (textIndex + 1) % texts.length;
      }
    }
    setTimeout(type, deleting ? SPEED_DEL : SPEED_TYPE);
  }
  setTimeout(type, 500);
})();


/* =============================================
   4. SCROLL REVEAL ANIMATION
   ============================================= */
(function initReveal() {
  const revealEls = document.querySelectorAll('.reveal');
  if (!revealEls.length) return;

  if (!('IntersectionObserver' in window)) {
    revealEls.forEach(el => el.classList.add('visible'));
    return;
  }

  document.documentElement.classList.add('js-reveal-ready');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  revealEls.forEach(el => observer.observe(el));
})();


/* =============================================
   5. PROJECTS DATA + RENDERING + FILTER
   ============================================= */
const PROJECTS = [
  // ================= n8n PROJECTS =================
  {
    id: 1,
    slug: 'n8n-facebook-messenger-ai-chatbot',
    title: 'FB Page AI Chatbot',
    category: 'n8n',
    isAI: true,
    tag: 'n8n + AI',
    desc: 'AI-powered Messenger chatbot automating responses, tasks, and customer engagement with Google Gemini API.',
    longDesc: 'An n8n-powered AI chatbot for Facebook Messenger that automates customer communication. It handles inquiries and sales conversations 24/7, providing instant, intelligent responses and streamlining daily workflows without human intervention.',
    problem: 'Manual replies to customer inquiries on Facebook Messenger led to response delays, qualified lead abandonment, and lost sales opportunities.',
    solution: 'Built an n8n workflow utilizing the Google Gemini API to interpret buyer intent, answer FAQs instantly, and qualify prospects.',
    impact: 'Reduced response times to under 5 seconds, automated 90% of basic inquiries, and boosted qualified sales lead capture by 40%.',
    tools: ['n8n', 'Google Gemini API', 'FB Messenger API', 'Google Sheets'],
    img: '/images/n8n-project-1.png',
    imgWidth: 1200,
    imgHeight: 565,
    imgAlts: ['n8n workflow diagram for Facebook Messenger AI chatbot powered by Google Gemini API'],
  },
  {
    id: 2,
    slug: 'n8n-multi-channel-ai-assistant',
    title: 'AI Math Solver & Web Researcher on Messenger',
    category: 'n8n',
    isAI: true,
    tag: 'n8n + Messenger',
    desc: 'Text-based, ChatGPT-like math solver for both basic and complex problems with real-time web research.',
    longDesc: 'This n8n workflow integrates Facebook Messenger with advanced AI to solve math problems and perform real-time web research, providing users with instant, interactive, and context-aware assistance directly in chat.',
    problem: 'Users lacked a quick, convenient tool to get immediate help with math problems or web research directly within a familiar messaging app, often having to switch between different applications.',
    solution: 'An n8n workflow was created to connect Messenger to an AI that interprets user questions, computes math solutions, gathers live web references via Perplexity AI, and delivers concise, multi-lingual answers in a conversational format.',
    impact: 'Delivers on-demand academic and research responses in under 5 seconds inside Messenger, eliminating app-switching and automating 100% of routine Q&A.',
    tools: ['n8n', 'Google Gemini API', 'Perplexity.ai API', 'FB Messenger API', 'Web Research'],
    img: '/images/n8n-project-2.png',
    imgWidth: 1200,
    imgHeight: 568,
    imgAlts: ['n8n workflow connecting Facebook Messenger to Google Gemini and Perplexity AI for math solving and web research'],
  },
  {
    id: 3,
    slug: 'zendesk-ai-support-triage',
    title: 'Zendesk Customer Support Ticketing System',
    category: 'n8n',
    isAI: true,
    tag: 'n8n + Zendesk API',
    desc: 'Automates ticket creation, AI categorization, and agent assignment from incoming support emails.',
    longDesc: 'This workflow automates customer support by monitoring an inbox, creating tickets in a helpdesk system, categorizing requests with AI, and assigning them to the appropriate agents based on predefined rules.',
    problem: 'The support team spent significant time manually triaging incoming emails, creating tickets, and assigning them to agents. This led to slower response times and inefficient workload distribution.',
    solution: 'An n8n workflow was developed to watch a support inbox. It uses AI to parse emails, create tickets in Zendesk, categorize the issue, and assign it to the correct agent automatically.',
    impact: 'Reduced manual ticket triage time by 85%, cut initial response times by 3x, and automatically categorized and routed 100% of incoming support emails.',
    tools: ['n8n', 'Gmail API', 'Zendesk API', 'Google Gemini API', 'Perplexity.ai API'],
    img: '/images/n8n-project-3.png',
    imgWidth: 1200,
    imgHeight: 541,
    imgAlts: ['n8n Zendesk customer support ticketing automation workflow using Gmail API and AI categorization'],
  },

  // ================= MAKE.COM PROJECTS =================
  {
    id: 5,
    slug: 'gmail-google-drive-ai-document-sorter',
    title: 'Auto Sort Gmail Attachments on Google Drive',
    category: 'make',
    isAI: true,
    tag: 'Make.com',
    desc: 'Automates fetching unread email attachments, renames files with AI, uploads to Google Drive, logs info in Sheets, and sends summary notifications.',
    longDesc: 'This workflow automates retrieving unread email attachments, using AI to generate concise filenames. It uploads files to Google Drive, logs details in Sheets, and sends notification emails to clients.',
    problem: 'The client faced challenges with managing and organizing a high volume of email attachments, leading to disorganized files, manual data entry, and wasted time searching for important documents.',
    solution: 'An automated system was created to fetch attachments, rename them intelligently with Gemini AI, upload to Google Drive, log information in Google Sheets, and notify users, ensuring a streamlined and organized process.',
    impact: 'Saved 8–12 hours/week of manual attachment sorting, cut filing errors by 95%, and gave the team instant searchable access to client documents.',
    tools: ['Gmail API', 'Google Drive', 'Google Sheets', 'Gemini', 'Make.com'],
    img: '/images/make-project-1.png',
    imgWidth: 1200,
    imgHeight: 563,
    imgAlts: ['Make.com workflow scenario auto-sorting Gmail attachments into Google Drive with Gemini AI filenames'],
  },
  {
    id: 6,
    slug: 'asana-xero-accounting-sync',
    title: 'Asana Sync with Xero Automation',
    category: 'make',
    isAI: false,
    tag: 'Make.com + Xero',
    desc: 'Syncs completed Asana tasks with Xero and Google Sheets, updates accounting records, and uploads data attachments automatically.',
    longDesc: 'A Make.com scenario that seamlessly integrates Asana, Xero, and Google Sheets. It automates financial tracking and reporting by syncing completed tasks with transactions and updating records in real-time.',
    problem: 'The client manually reconciled completed project tasks in Asana with financial records in Xero, a time-consuming process prone to errors that delayed financial reporting and decision-making.',
    solution: 'An automated workflow was developed to track completed Asana tasks, sync financial data to Xero, and populate Google Sheets with updated records, including automated attachment uploads for reconciliation.',
    impact: 'Saved 10+ hours/week on manual financial reconciliation, eliminated invoice-matching errors, and delivered real-time Asana-to-Xero accounting visibility.',
    tools: ['Make.com', 'Asana API', 'Xero API', 'Google Sheets'],
    img: '/images/make-project-2.png',
    imgWidth: 1200,
    imgHeight: 568,
    imgAlts: ['Make.com scenario syncing completed Asana tasks with Xero accounting records and Google Sheets'],
  },
  {
    id: 7,
    slug: 'vapi-ai-voice-sales-agent',
    title: 'Lead Qualifier + Research + Voice Agent with Proposal Generator',
    category: 'make',
    isAI: true,
    tag: 'Make.com + Voice Agent',
    desc: 'An autonomous sales agent that researches leads, performs voice qualification via VAPI, and instantly generates proposals or follow-up communications.',
    longDesc: 'This Make.com scenario integrates Airtable, Perplexity AI, and VAPI to autonomously research and call new leads. It intelligently routes outcomes to generate PandaDoc proposals or send email follow-ups via Gmail.',
    problem: 'Sales teams often struggle to instantly research and contact incoming leads. Delayed responses and manual proposal drafting processes result in missed opportunities and a slow, inefficient sales pipeline.',
    solution: 'Created a fully automated workflow that uses AI to research and call leads, then dynamically generates custom PandaDoc proposals or sends follow-up emails based on the call outcome.',
    impact: 'Qualified incoming leads in under 60 seconds via VAPI voice AI, reduced proposal turnaround from hours to under 2 minutes, and saved 15+ hours/week for sales reps.',
    tools: ['Make.com', 'VAPI', 'Slack API', 'Airtable API', 'Gmail API', 'Perplexity AI API', 'Pandadoc'],
    img: '/images/make-project-3.png',
    imgWidth: 1200,
    imgHeight: 569,
    imgAlts: ['Make.com autonomous VAPI voice AI sales agent workflow with Perplexity research and PandaDoc proposal generation'],
  },

  // ================= ZAPIER PROJECTS =================
  {
    id: 9,
    slug: 'zapier-lead-enrichment-routing',
    title: 'Zapier + Asana CRM Automation',
    category: 'zapier',
    isAI: false,
    tag: 'Zapier + CRM',
    desc: 'A central Zapier automation connecting Asana, Google Drive, and Gmail to automate project setup, client follow-ups, and post-service engagement.',
    longDesc: 'This comprehensive automation transforms Asana into a fully functional CRM. It utilizes multi-step Zapier Paths to trigger stage-specific actions—from folder creation to targeted email campaigns—based on pipeline movements.',
    problem: 'The client struggled with manual CRM management in Asana, leading to inconsistent communication, missed follow-ups, and significant time wasted on repetitive administrative tasks like folder creation and drafting emails.',
    solution: 'I engineered a robust multi-path Zapier workflow that monitors Asana columns. It automatically executes administrative tasks and sends AI-personalized emails specific to the lead\'s current stage and service package.',
    impact: 'Saved 10+ hours/week of repetitive project setup, ensured 100% pipeline stage follow-through, and accelerated client onboarding.',
    tools: ['Asana', 'Zapier', 'Google Drive', 'Gmail'],
    img: '/images/zapier-project-1.png',
    imgWidth: 1200,
    imgHeight: 564,
    imgAlts: ['Multi-step Zapier Paths CRM workflow connecting Asana pipeline stages with Google Drive and Gmail'],
  },
  {
    id: 10,
    slug: 'klaviyo-black-friday-lead-automation',
    title: 'Perspective Lead Routing - Klaviyo & Superchat for Black Friday Sale',
    category: 'zapier',
    isAI: false,
    tag: 'Zapier + Klaviyo + Superchat',
    desc: 'A smart lead routing system using Zapier Paths to direct Perspective funnel leads to either Klaviyo (Email) or Superchat (WhatsApp/SMS) based on contact data.',
    longDesc: 'This automation connects a "Perspective" mobile funnel to marketing platforms via Zapier. It utilizes conditional logic (Paths) to intelligently route leads: email-only leads go to Klaviyo, while mobile-number leads trigger WhatsApp flows in Superchat.',
    problem: 'The client\'s Black Friday funnel captured mixed data points (emails vs. phone numbers), causing fragmentation. Without routing, leads were getting lost or sent to the wrong platform, resulting in missed engagement opportunities during a high-stakes sale.',
    solution: 'Built a "Traffic Cop" automation in Zapier using Paths. It evaluates every incoming lead\'s data availability (Email vs. Phone) and instantly routes them to the correct nurture sequence in either Klaviyo or Superchat.',
    impact: 'Routed 100% of Black Friday funnel leads in real time across Klaviyo email and Superchat WhatsApp/SMS with zero dropped contacts, boosting campaign open rates and conversion readiness.',
    tools: ['Zapier', 'Klaviyo', 'Superchat', 'Perspective', 'Gmail', 'Whatsapp'],
    img: '/images/zapier-project-7-1.png',
    imgWidth: 1200,
    imgHeight: 534,
    imgAlts: ['Zapier Paths conditional lead routing workflow connecting Perspective funnel to Klaviyo and Superchat'],
  },

  // ================= GHL PROJECTS =================
  {
    id: 13,
    slug: 'gohighlevel-appointment-booking-funnel',
    title: 'Facebook 3 Steps Funnel Automation',
    category: 'ghl',
    isAI: false,
    tag: 'GoHighLevel',
    desc: 'A comprehensive GoHighLevel ecosystem automating the sales funnel from Facebook lead capture to closing, appointment lifecycles, and pipeline updates.',
    longDesc: 'A comprehensive HighLevel (GHL) automation ecosystem designed to capture Facebook leads, automate multi-channel follow-ups (SMS/Email), manage appointment lifecycles, and streamline pipeline stages from initial inquiry to closed deal.',
    problem: 'Manual lead management caused delayed responses, resulting in lost opportunities and high appointment no-show rates. The business lacked a cohesive system to track lead status, manage cancellations, or re-engage unresponsive prospects effectively.',
    solution: 'I engineered an end-to-end workflow that automates immediate nurture, halts sequences upon response, enforces appointment reminders to reduce no-shows, and dynamically updates pipeline stages based on real-time lead behavior and booking status.',
    impact: 'Delivered 24/7 instant SMS and email lead follow-up, cut appointment no-shows by 40%+, and automated 100% of CRM pipeline stage updates.',
    tools: ['GoHighLevel', 'Facebook Ads API', 'Google', 'Google Calendar'],
    img: [
      '/images/ghl-project-1-step-1.png',
      '/images/ghl-project-1-step-2.png',
      '/images/ghl-project-1-step-3.png',
      '/images/ghl-project-1-step-4.png',
      '/images/ghl-project-1-step-5.png',
      '/images/ghl-project-1-step-6.png',
      '/images/ghl-project-1-step-7.png',
      '/images/ghl-project-1-step-8.png',
    ],
    imgWidth: 1200,
    imgHeight: 566,
    imgDimensions: [
      { width: 1200, height: 566 },
      { width: 807, height: 865 },
      { width: 1081, height: 883 },
      { width: 1200, height: 562 },
      { width: 1058, height: 893 },
      { width: 960, height: 891 },
      { width: 1200, height: 561 },
      { width: 1200, height: 560 },
    ],
    imgAlts: [
      'GoHighLevel 3-step Facebook lead funnel automation workflow overview (step 1 of 8)',
      'GoHighLevel SMS and email lead nurture sequence workflow (step 2 of 8)',
      'GoHighLevel response detection and sequence stop logic (step 3 of 8)',
      'GoHighLevel appointment booking lifecycle automation (step 4 of 8)',
      'GoHighLevel automated appointment reminder workflow reducing no-shows (step 5 of 8)',
      'GoHighLevel cancellation and rescheduling re-engagement automation (step 6 of 8)',
      'GoHighLevel dynamic sales pipeline stage update workflow (step 7 of 8)',
      'GoHighLevel closed-deal tracking and reporting workflow (step 8 of 8)',
    ],
  },
  {
    id: 14,
    slug: 'gohighlevel-lead-nurture-crm',
    title: 'Conversational AI for FB Messenger Appointment Booking Chatbot',
    category: 'ghl',
    isAI: true,
    tag: 'GoHighLevel + AI Chatbot',
    desc: 'An intelligent GoHighLevel (GHL) chatbot that engages Facebook Messenger leads, handles appointment booking conversations, and automates follow-up.',
    longDesc: 'This HighLevel workflow utilizes "Conversation AI" to converse with leads directly in Messenger. It features complex branching logic to handle booking requests, timeouts, and successful appointment scheduling without human intervention.',
    problem: 'Managing Facebook Messenger inquiries manually is time-consuming and prone to delays. Leads often go cold if they don\'t receive immediate replies, and scheduling appointments requires constant back-and-forth communication.',
    solution: 'Deployed an AI-driven workflow that instantly engages Messenger leads. It automatically attempts to book appointments, detects when a user stops responding (timeouts), and triggers re-engagement attempts or notifications accordingly.',
    impact: 'Provided 24/7 instant engagement in under 10 seconds, eliminated manual scheduling back-and-forth, and lifted lead-to-appointment conversion rates.',
    tools: ['GoHighLevel', 'Gmail API', 'OpenAI'],
    img: '/images/ghl-project-2.png',
    imgWidth: 1200,
    imgHeight: 567,
    imgAlts: ['GoHighLevel Conversation AI Facebook Messenger appointment booking chatbot workflow'],
  },
];

(function initProjects() {
  const grid = document.getElementById('projectsGrid');
  if (!grid) return;
  const filters = document.querySelectorAll('.filter-btn');
  const modal = document.getElementById('projectModal');
  const modalContent = document.getElementById('modalContent');
  const modalClose = document.getElementById('modalClose');

  function escapeAttr(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function normalizeFilter(val) {
    if (!val) return 'all';
    const v = String(val).toLowerCase().trim();
    if (v === 'gohighlevel' || v === 'ghl') return 'ghl';
    if (v === 'make.com' || v === 'make') return 'make';
    return v;
  }

  function isProjectsArchivePage() {
    return window.location.pathname.includes('projects');
  }

  let activeProjectSlug = null;

  function bindProjectCardEvents() {
    grid.querySelectorAll('.project-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('.project-static-details')) return;
        const anchor = e.target.closest('a');
        const id = parseInt(card.dataset.id, 10);
        const slug = card.dataset.slug || card.id || (PROJECTS.find(p => p.id === id)?.slug);
        if (anchor) {
          if (isProjectsArchivePage()) {
            e.preventDefault();
            if (slug && window.location.hash !== `#${slug}`) {
              history.replaceState(null, '', `#${slug}`);
            }
            openModal(id);
          }
          return;
        }
        openModal(id);
      });
    });
  }

  function renderProjects(filter = 'all') {
    const normalizedFilter = normalizeFilter(filter);
    const isHomePage = !!document.querySelector('.projects-cta') && !isProjectsArchivePage();
    let list = PROJECTS;

    if (normalizedFilter === 'ai') {
      list = PROJECTS.filter(p => p.isAI);
    } else if (normalizedFilter !== 'all') {
      list = PROJECTS.filter(p => p.category === normalizedFilter);
    }

    if (isHomePage) {
      if (normalizedFilter === 'all') {
        const featuredIds = [1, 2, 3, 7];
        list = featuredIds.map(id => PROJECTS.find(p => p.id === id)).filter(Boolean);
      } else {
        list = list.slice(0, 1);
      }
    }

    const headingTag = isHomePage ? 'h3' : 'h2';

    grid.innerHTML = list.map(p => {
      const firstImg = Array.isArray(p.img) ? p.img[0] : p.img;
      const firstAlt = Array.isArray(p.imgAlts) && p.imgAlts[0] ? p.imgAlts[0] : p.title;
      return `
      <article class="project-card" data-id="${p.id}" data-slug="${p.slug}">
        <div class="project-image">
          <img src="${firstImg}" alt="${escapeAttr(firstAlt)}" width="${p.imgWidth}" height="${p.imgHeight}" loading="lazy" decoding="async" />
          <div class="project-overlay">
            <button class="project-overlay-btn" type="button">View Details</button>
          </div>
        </div>
        <div class="project-body">
          <span class="project-tag">${p.tag}</span>
          <${headingTag} class="project-title"><a href="/projects#${p.slug}">${p.title}</a></${headingTag}>
          <p>${p.desc}</p>
          <div class="project-card-actions">
            <a href="/projects#${p.slug}" class="btn-ghost" style="padding: 6px 12px; font-size: 0.78rem;">Case Study</a>
          </div>
          <details class="project-static-details">
            <summary>Read Full Case Study (Problem, Solution &amp; Impact)</summary>
            <div class="project-static-details-body">
              <p><strong>Problem:</strong> ${p.problem}</p>
              <p><strong>Solution:</strong> ${p.solution}</p>
              <p><strong>Impact:</strong> ${p.impact}</p>
            </div>
          </details>
        </div>
      </article>
    `;
    }).join('');

    bindProjectCardEvents();
  }

  function openModal(id) {
    if (!modal || !modalContent) return;
    const p = PROJECTS.find(x => x.id === id);
    if (!p) return;

    activeProjectSlug = p.slug;
    const imgList = Array.isArray(p.img) ? p.img : [p.img];
    const altList = Array.isArray(p.imgAlts) && p.imgAlts.length === imgList.length
      ? p.imgAlts
      : imgList.map((_, i) => imgList.length > 1 ? `${p.title} (step ${i + 1} of ${imgList.length})` : p.title);
    const dimList = Array.isArray(p.imgDimensions) && p.imgDimensions.length === imgList.length
      ? p.imgDimensions
      : imgList.map(() => ({ width: p.imgWidth || 1200, height: p.imgHeight || 565 }));

    modalContent.innerHTML = `
      <div class="modal-img-wrap">
        <img src="${imgList[0]}" alt="${escapeAttr(altList[0])}" width="${dimList[0].width}" height="${dimList[0].height}" class="modal-img" loading="lazy" decoding="async" />
        <div class="modal-img-hint"><i class="fas fa-search-plus"></i> Click to enlarge</div>
        ${imgList.length > 1 ? `
          <button class="modal-cycle-btn prev" id="modalCyclePrev" type="button" aria-label="Previous Image"><i class="fas fa-chevron-left"></i></button>
          <button class="modal-cycle-btn next" id="modalCycleNext" type="button" aria-label="Next Image"><i class="fas fa-chevron-right"></i></button>
          <div class="modal-cycle-counter" id="modalCycleCounter">1 / ${imgList.length}</div>
        ` : ''}
      </div>
      <span class="modal-tag">${p.tag}</span>
      <h2 class="modal-title">${p.title}</h2>
      <p class="modal-desc">${p.longDesc}</p>
      <div class="modal-case-section">
        <h3 class="modal-section-title"><i class="fas fa-exclamation-circle" style="color:#ef4444;margin-right:6px;"></i> Problem</h3>
        <p class="modal-section-text">${p.problem}</p>
      </div>
      <div class="modal-case-section">
        <h3 class="modal-section-title"><i class="fas fa-check-circle" style="color:#22c55e;margin-right:6px;"></i> Solution</h3>
        <p class="modal-section-text">${p.solution}</p>
      </div>
      <div class="modal-case-section">
        <h3 class="modal-section-title"><i class="fas fa-chart-line" style="color:var(--clr-accent);margin-right:6px;"></i> Impact</h3>
        <p class="modal-section-text">${p.impact}</p>
      </div>
      <h3 style="color:var(--clr-text);font-family:var(--font-heading);margin-bottom:12px;font-size:0.95rem;">Tools Used</h3>
      <div class="modal-tools">
        ${p.tools.map(t => `<span class="modal-tool">${t}</span>`).join('')}
      </div>
      <div style="margin-top:24px;display:flex;gap:12px;flex-wrap:wrap;">
        <a href="/#book-call" class="btn-primary modal-cta-btn"><i class="fas fa-calendar-check"></i> Request Similar Automation</a>
      </div>
    `;

    const modalCtaBtn = modalContent.querySelector('.modal-cta-btn');
    if (modalCtaBtn) {
      modalCtaBtn.addEventListener('click', () => closeModal());
    }

    // Dynamic Lightbox Creation
    let lightbox = document.getElementById('globalLightbox');
    if (!lightbox) {
      lightbox = document.createElement('div');
      lightbox.id = 'globalLightbox';
      lightbox.className = 'lightbox-overlay';
      lightbox.innerHTML = `
        <img id="lightboxImg" src="" alt="" />
        <button class="lightbox-cycle-btn prev" id="lightboxPrev" type="button" aria-label="Previous Image"><i class="fas fa-chevron-left"></i></button>
        <button class="lightbox-cycle-btn next" id="lightboxNext" type="button" aria-label="Next Image"><i class="fas fa-chevron-right"></i></button>
        <div class="lightbox-cycle-counter" id="lightboxCounter">1 / 1</div>
      `;
      document.body.appendChild(lightbox);

      lightbox.addEventListener('click', (e) => {
        if (e.target.closest('.lightbox-cycle-btn')) return; // Don't close if clicking arrows
        lightbox.classList.remove('open');
      });

      // Bind Lightbox Cycle Listeners Once
      const lbImg = lightbox.querySelector('#lightboxImg');
      const lbPrev = lightbox.querySelector('#lightboxPrev');
      const lbNext = lightbox.querySelector('#lightboxNext');
      const lbCounter = lightbox.querySelector('#lightboxCounter');

      function updateLightboxStep(newIndex) {
        lightbox.currentImgIndex = newIndex;
        lbImg.src = lightbox.imgList[newIndex];
        lbImg.alt = (lightbox.altList && lightbox.altList[newIndex]) || 'Workflow diagram';
        lbCounter.textContent = `${newIndex + 1} / ${lightbox.imgList.length}`;

        const mImg = modalContent.querySelector('.modal-img');
        const mCount = modalContent.querySelector('#modalCycleCounter');
        if (mImg) {
          mImg.src = lightbox.imgList[newIndex];
          mImg.alt = lbImg.alt;
          if (lightbox.dimList && lightbox.dimList[newIndex]) {
            mImg.width = lightbox.dimList[newIndex].width;
            mImg.height = lightbox.dimList[newIndex].height;
          }
        }
        if (mCount) mCount.textContent = `${newIndex + 1} / ${lightbox.imgList.length}`;
      }

      lbPrev.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!lightbox.imgList || lightbox.imgList.length <= 1) return;
        updateLightboxStep((lightbox.currentImgIndex - 1 + lightbox.imgList.length) % lightbox.imgList.length);
      });

      lbNext.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!lightbox.imgList || lightbox.imgList.length <= 1) return;
        updateLightboxStep((lightbox.currentImgIndex + 1) % lightbox.imgList.length);
      });
    }

    function openLightbox(startIndex) {
      lightbox.imgList = imgList;
      lightbox.altList = altList;
      lightbox.dimList = dimList;
      lightbox.currentImgIndex = startIndex;

      const lbImg = document.getElementById('lightboxImg');
      const lbPrev = document.getElementById('lightboxPrev');
      const lbNext = document.getElementById('lightboxNext');
      const lbCounter = document.getElementById('lightboxCounter');

      if (lbImg) {
        lbImg.src = imgList[startIndex];
        lbImg.alt = altList[startIndex];
      }

      if (lbPrev && lbNext && lbCounter) {
        if (imgList.length > 1) {
          lbPrev.style.display = 'flex';
          lbNext.style.display = 'flex';
          lbCounter.style.display = 'block';
          lbCounter.textContent = `${startIndex + 1} / ${imgList.length}`;
        } else {
          lbPrev.style.display = 'none';
          lbNext.style.display = 'none';
          lbCounter.style.display = 'none';
        }
      }
      lightbox.classList.add('open');
    }

    // Cycle Events
    let currentImgIndex = 0;
    const mainImg = modalContent.querySelector('.modal-img');
    const prevBtn = modalContent.querySelector('#modalCyclePrev');
    const nextBtn = modalContent.querySelector('#modalCycleNext');
    const counter = modalContent.querySelector('#modalCycleCounter');

    if (prevBtn && nextBtn && counter && mainImg) {
      function syncModalImage(idx) {
        currentImgIndex = idx;
        mainImg.src = imgList[idx];
        mainImg.alt = altList[idx];
        mainImg.width = dimList[idx].width;
        mainImg.height = dimList[idx].height;
        counter.textContent = `${idx + 1} / ${imgList.length}`;
      }

      prevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        syncModalImage((currentImgIndex - 1 + imgList.length) % imgList.length);
      });

      nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        syncModalImage((currentImgIndex + 1) % imgList.length);
      });
    }

    // Click to enlarge event
    const imgWrap = modalContent.querySelector('.modal-img-wrap');
    if (imgWrap && mainImg) {
      imgWrap.addEventListener('click', () => {
        openLightbox(currentImgIndex);
      });
    }

    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
    if (activeProjectSlug && window.location.hash === `#${activeProjectSlug}`) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    activeProjectSlug = null;
  }

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', e => {
      if (e.target === modal) {
        closeModal();
      }
    });
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      const lb = document.getElementById('globalLightbox');
      if (lb && lb.classList.contains('open')) {
        lb.classList.remove('open');
      } else {
        closeModal();
      }
    }
  });

  filters.forEach(btn => {
    btn.addEventListener('click', () => {
      filters.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      grid.style.opacity = '0';
      grid.style.transform = 'translateY(10px)';
      setTimeout(() => {
        renderProjects(btn.dataset.filter);
        grid.style.transition = 'all 0.4s ease';
        grid.style.opacity = '1';
        grid.style.transform = 'translateY(0)';
      }, 200);
    });
  });

  function openProjectFromHash() {
    const hash = window.location.hash.replace(/^#/, '').trim();
    if (!hash) return;
    const match = PROJECTS.find(p => p.slug === hash);
    if (match) {
      openModal(match.id);
    }
  }

  const urlParams = new URLSearchParams(window.location.search);
  const initialFilterParam = urlParams.get('filter');
  const initialFilter = initialFilterParam ? normalizeFilter(initialFilterParam) : 'all';

  if (initialFilterParam && filters.length) {
    filters.forEach(b => {
      const isMatch = normalizeFilter(b.dataset.filter) === initialFilter;
      b.classList.toggle('active', isMatch);
    });
  }

  if (initialFilter === 'all' && grid.querySelector('.project-card')) {
    bindProjectCardEvents();
  } else {
    renderProjects(initialFilter);
  }
  openProjectFromHash();
  window.addEventListener('hashchange', openProjectFromHash);
})();


/* =============================================
   6. TESTIMONIALS CAROUSEL
   ============================================= */
const TESTIMONIALS = [
  {
    name: 'Olivette Valdez',
    title: 'Entrepreneur, Acquapurro WRS',
    text: '"The AI Chatbot that I commissioned DFlowAutomation to create for my Facebook Page is a life-saver! It handles customer messages automatically, saves so much time, and boosted my sales by around 40%. The setup was seamless, professional, and truly transformed my daily operations with less effort."',
    rating: 5,
    avatar: '/images/olivette.jpg',
    imgWidth: 160,
    imgHeight: 163,
  },
  {
    name: 'Ezekiel V.',
    title: 'Content Creator, AskMeAnything',
    text: '"DFlowAutomation built an incredible ChatGPT-style automation for my Messenger page! It’s fast, intelligent, and engages my audience like never before. The setup was smooth, fully customized to my content, and has boosted my interaction and productivity tremendously. Highly recommended!"',
    rating: 5,
    avatar: '/images/ezekiel.jpg',
    imgWidth: 160,
    imgHeight: 160,
  },
];

(function initTestimonials() {
  const track = document.getElementById('testimonialsTrack');
  if (!track) return;
  const dotsEl = document.getElementById('testimonialsDots');
  const perPage = window.innerWidth > 1024 ? 3 : window.innerWidth > 640 ? 2 : 1;
  let current = 0;

  if (!track.querySelector('.testimonial-card')) {
    track.innerHTML = TESTIMONIALS.map(t => `
      <div class="testimonial-card">
        <div class="testimonial-stars">${'★'.repeat(t.rating)}</div>
        <p class="testimonial-text"><em class="testimonial-quote-em">${t.text}</em></p>
        <div class="testimonial-author">
          <div class="testimonial-avatar">
            ${t.avatar ? `<img src="${t.avatar}" alt="${t.name}, ${t.title}" width="${t.imgWidth}" height="${t.imgHeight}" loading="lazy" decoding="async" style="width: 100%; height: 100%; object-fit: cover;" />` : t.name[0]}
          </div>
          <div>
            <div class="testimonial-name">${t.name}</div>
            <div class="testimonial-title"><em>${t.title}</em></div>
          </div>
        </div>
      </div>
    `).join('');
  }

  const cardCount = track.querySelectorAll('.testimonial-card').length;
  const total = Math.max(1, Math.ceil(cardCount / perPage));


  dotsEl.innerHTML = Array.from({ length: total }, (_, i) =>
    `<button class="t-dot ${i === 0 ? 'active' : ''}" data-i="${i}"></button>`
  ).join('');

  function goTo(i) {
    current = i;
    const card = track.querySelector('.testimonial-card');
    if (!card) return;
    const cardW = card.offsetWidth + 24;
    track.style.transform = `translateX(-${current * perPage * cardW}px)`;
    dotsEl.querySelectorAll('.t-dot').forEach((d, j) => d.classList.toggle('active', j === i));
  }

  dotsEl.querySelectorAll('.t-dot').forEach(dot => {
    dot.addEventListener('click', () => goTo(parseInt(dot.dataset.i)));
  });

  // Auto-advance
  setInterval(() => goTo((current + 1) % total), 5000);
})();


/* =============================================
   7. BOOK A CALL & STRATEGY SESSION SYSTEM
   ============================================= */

/* ---- CONFIGURATION ----
   1. BOOKING_WEBHOOK_URL: Optional webhook (e.g. n8n, Make, Zapier, Resend).
   2. AUTOMATED DIRECT DISPATCH: Automatically sends booking summary to
      don@dflowautomation.com and confirmation email to the client!
------------------------------------------------------------- */
const OWNER_EMAIL = 'don@dflowautomation.com';
const BOOKING_WEBHOOK_URL = '';

function parseDateSlot(dateObjOrStr, timeStr) {
  let d;
  if (dateObjOrStr instanceof Date) {
    d = new Date(dateObjOrStr.getFullYear(), dateObjOrStr.getMonth(), dateObjOrStr.getDate());
  } else if (typeof dateObjOrStr === 'string') {
    const parsed = new Date(dateObjOrStr);
    if (!isNaN(parsed.getTime())) {
      d = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
    } else {
      d = new Date();
    }
  } else {
    d = new Date();
  }

  if (timeStr) {
    const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
    if (match) {
      let hours = parseInt(match[1], 10);
      const minutes = parseInt(match[2], 10);
      const ampm = match[3].toUpperCase();
      if (ampm === 'PM' && hours < 12) hours += 12;
      if (ampm === 'AM' && hours === 12) hours = 0;
      d.setHours(hours, minutes, 0, 0);
    }
  }
  return d;
}

function getDateKey(dateObj) {
  if (!(dateObj instanceof Date) || isNaN(dateObj.getTime())) return '';
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function timeToMinutes(timeStr) {
  if (!timeStr) return -1;
  const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!match) return -1;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const ampm = match[3].toUpperCase();
  if (ampm === 'PM' && hours < 12) hours += 12;
  if (ampm === 'AM' && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

const BOOKINGS_STORAGE_KEY = 'dflow_booked_slots';

function getBookedSlots() {
  try {
    const raw = localStorage.getItem(BOOKINGS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch (e) {
    return {};
  }
}

function saveBookedSlot(dateKey, timeStr) {
  if (!dateKey || !timeStr) return getBookedSlots();
  try {
    const bookings = getBookedSlots();
    if (!Array.isArray(bookings[dateKey])) {
      bookings[dateKey] = [];
    }
    if (!bookings[dateKey].includes(timeStr)) {
      bookings[dateKey].push(timeStr);
    }
    localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings));
    return bookings;
  } catch (e) {
    console.warn('Error saving booked slot:', e);
    return {};
  }
}

function isSlotAvailable(dateKey, slotTime) {
  if (!dateKey || !slotTime) return { available: false, reason: 'invalid_args' };
  const bookings = getBookedSlots();
  const dayBookings = bookings[dateKey] || [];

  // RULE 1: Only twice on the same day (max 2 bookings per day)
  if (dayBookings.length >= 2) {
    return { available: false, reason: 'day_full' };
  }

  const candidateMin = timeToMinutes(slotTime);
  if (candidateMin === -1) return { available: false, reason: 'invalid_time' };

  for (const bookedTime of dayBookings) {
    // RULE 2: No double booking on the same time on the same day
    if (bookedTime === slotTime) {
      return { available: false, reason: 'already_booked' };
    }

    // RULE 3: The time in-between should be 2 hours apart minimum (120 min)
    const bookedMin = timeToMinutes(bookedTime);
    if (bookedMin !== -1) {
      const diff = Math.abs(candidateMin - bookedMin);
      if (diff < 120) {
        return { available: false, reason: 'buffer_conflict', conflictWith: bookedTime, diff };
      }
    }
  }

  return { available: true };
}

// Global debug/inspection helpers
window.getPortfolioBookings = getBookedSlots;
window.clearPortfolioBookings = function () {
  localStorage.removeItem(BOOKINGS_STORAGE_KEY);
  if (typeof window.refreshBookingCalendar === 'function') window.refreshBookingCalendar();
  return {};
};
window.seedPortfolioBooking = function (dateKey, timeStr) {
  saveBookedSlot(dateKey, timeStr);
  if (typeof window.refreshBookingCalendar === 'function') window.refreshBookingCalendar();
};

function buildGCalUrl({ date, time, name, email }, meetUrl) {
  const startDate = parseDateSlot(date, time);
  const endDate = new Date(startDate.getTime() + 30 * 60000);
  const pad = n => String(n).padStart(2, '0');
  const fmt = d => d.getUTCFullYear() +
    pad(d.getUTCMonth() + 1) +
    pad(d.getUTCDate()) + 'T' +
    pad(d.getUTCHours()) +
    pad(d.getUTCMinutes()) +
    pad(d.getUTCSeconds()) + 'Z';

  const start = fmt(startDate);
  const end = fmt(endDate);
  const title = encodeURIComponent('Free Strategy Call — DFlowAutomation');
  const desc = encodeURIComponent(`Your free 30-minute strategy call with Don Sufrir (DFlowAutomation).\n\nBooking for: ${name || 'Client'}\nClient Email: ${email || 'N/A'}\nGoogle Meet Link: ${meetUrl}\n\nAutomations & AI Systems consultation.`);
  const loc = encodeURIComponent(meetUrl);
  const attendees = email ? `&add=${OWNER_EMAIL},${encodeURIComponent(email)}` : `&add=${OWNER_EMAIL}`;
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${start}/${end}&details=${desc}&location=${loc}${attendees}`;
}

function downloadIcsFile({ date, time, name, email }, meetUrl) {
  const startDate = parseDateSlot(date, time);
  const endDate = new Date(startDate.getTime() + 30 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  const formatIcsDate = (d) => {
    return d.getUTCFullYear() +
      pad(d.getUTCMonth() + 1) +
      pad(d.getUTCDate()) + 'T' +
      pad(d.getUTCHours()) +
      pad(d.getUTCMinutes()) +
      pad(d.getUTCSeconds()) + 'Z';
  };

  const uid = 'dflow-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9) + '@dflowautomation.com';
  const now = formatIcsDate(new Date());
  const dtStart = formatIcsDate(startDate);
  const dtEnd = formatIcsDate(endDate);

  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//DFlowAutomation//Booking Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:REQUEST',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${now}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    'SUMMARY:Free Strategy Call — DFlowAutomation',
    `DESCRIPTION:Free 30-minute strategy call with Don Sufrir (DFlowAutomation).\\n\\nBooked for: ${name || 'Client'}\\nEmail: ${email || ''}\\nGoogle Meet: ${meetUrl}`,
    `LOCATION:${meetUrl}`,
    `ORGANIZER;CN="Don Sufrir":mailto:${OWNER_EMAIL}`,
    email ? `ATTENDEE;CUTYPE=INDIVIDUAL;ROLE=REQ-PARTICIPANT;PARTSTAT=ACCEPTED;CN="${name || 'Client'}":mailto:${email}` : '',
    'STATUS:CONFIRMED',
    'BEGIN:VALARM',
    'TRIGGER:-PT30M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Strategy Call with DFlowAutomation in 30 minutes',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].filter(Boolean);

  const icsContent = icsLines.join('\r\n');
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `dflowautomation-strategy-call-${dtStart.slice(0, 8)}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---- BOOKING REMINDER SCHEDULER ----
   Stores upcoming booking reminders in localStorage.
   Sends a reminder email 30 minutes before the call via FormSubmit.
   On every page load, scans for pending reminders and sets timeouts.
   ------------------------------------------------------------ */
const REMINDER_STORAGE_KEY = 'dflow_booking_reminders';
const REMINDER_LEAD_MINUTES = 30;

function getScheduledReminders() {
  try {
    return JSON.parse(localStorage.getItem(REMINDER_STORAGE_KEY) || '[]');
  } catch { return []; }
}

function saveScheduledReminders(reminders) {
  try { localStorage.setItem(REMINDER_STORAGE_KEY, JSON.stringify(reminders)); } catch {}
}

/**
 * Convert a Date object + "H:MM AM/PM" string → epoch millis in Philippine Time (UTC+8).
 */
function bookingToEpoch(dateObj, timeStr) {
  const m = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!m) return null;
  let hours = parseInt(m[1], 10);
  const mins = parseInt(m[2], 10);
  const ampm = m[3].toUpperCase();
  if (ampm === 'PM' && hours !== 12) hours += 12;
  if (ampm === 'AM' && hours === 12) hours = 0;

  // Build a date from the booking's calendar date parts
  let d;
  if (dateObj instanceof Date && !isNaN(dateObj.getTime())) {
    d = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate(), hours, mins, 0, 0);
  } else if (typeof dateObj === 'string') {
    const parsed = new Date(dateObj);
    if (!isNaN(parsed.getTime())) {
      d = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate(), hours, mins, 0, 0);
    }
  }
  if (!d) return null;

  // The user's browser is in Philippine Time (UTC+8).
  // If the browser isn't in PHT, adjust — but for simplicity, assume local timezone matches.
  return d.getTime();
}

function scheduleBookingReminder(data) {
  const bookingEpoch = bookingToEpoch(data.date_obj || data.booking_date, data.booking_time);
  if (!bookingEpoch) {
    console.warn('Could not parse booking time for reminder scheduling.');
    return;
  }

  const reminderEpoch = bookingEpoch - (REMINDER_LEAD_MINUTES * 60 * 1000);
  const now = Date.now();

  // Don't schedule if the reminder time is already past
  if (reminderEpoch < now - 60000) {
    console.log('Reminder time already passed; skipping schedule.');
    return;
  }

  const gcalLink = buildGCalUrl({
    date: data.date_obj || data.booking_date,
    time: data.booking_time,
    name: data.from_name,
    email: data.from_email
  }, data.meet_url);

  const reminder = {
    id: `rem_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    clientName: data.from_name,
    clientEmail: data.from_email,
    bookingDate: data.booking_date,
    bookingTime: data.booking_time,
    meetUrl: data.meet_url,
    gcalLink,
    reminderEpoch,
    bookingEpoch,
    sent: false
  };

  const reminders = getScheduledReminders();
  reminders.push(reminder);
  saveScheduledReminders(reminders);

  // Set in-browser timeout
  const delay = reminderEpoch - now;
  if (delay > 0) {
    setTimeout(() => fireReminder(reminder.id), delay);
    console.log(`Booking reminder scheduled: fires in ${Math.round(delay / 60000)} min (${new Date(reminderEpoch).toLocaleTimeString()})`);
  }
}

async function fireReminder(reminderId) {
  const reminders = getScheduledReminders();
  const idx = reminders.findIndex(r => r.id === reminderId);
  if (idx === -1 || reminders[idx].sent) return;

  const rem = reminders[idx];
  console.log(`🔔 Firing 30-min booking reminder for ${rem.clientName} (${rem.clientEmail})`);

  // 1. Send reminder email to client via FormSubmit
  await sendReminderEmail(rem);

  // 2. Send reminder notification to owner
  await sendOwnerReminderEmail(rem);

  // 3. Show browser notification if available
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('📅 Strategy Call in 30 Minutes', {
      body: `Your call with DFlowAutomation is at ${rem.bookingTime}.\nGoogle Meet: ${rem.meetUrl}`,
      icon: 'https://dflowautomation.com/favicon.ico',
      tag: `dflow-reminder-${rem.id}`
    });
  }

  // 4. Mark as sent
  reminders[idx].sent = true;
  saveScheduledReminders(reminders);
}

async function sendReminderEmail(rem) {
  try {
    const payload = {
      _subject: `⏰ Reminder: Your Strategy Call is in 30 Minutes!`,
      _replyto: OWNER_EMAIL,
      _template: 'table',
      _captcha: 'false',
      _autoresponse: [
        `Hi ${rem.clientName},`,
        ``,
        `This is a friendly reminder that your Free Strategy Call with DFlowAutomation starts in 30 minutes!`,
        ``,
        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
        `📅 Date: ${rem.bookingDate}`,
        `⏰ Time: ${rem.bookingTime} (Philippine Time)`,
        `📹 Google Meet: ${rem.meetUrl}`,
        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
        ``,
        `👉 Join the call here: ${rem.meetUrl}`,
        ``,
        `Tips to prepare:`,
        `• Have a list of your biggest time-consuming tasks ready`,
        `• Think about your automation goals for the next 90 days`,
        `• Prepare any questions about AI & automation workflows`,
        ``,
        `See you soon!`,
        ``,
        `Best regards,`,
        `Don Sufrir`,
        `DFlowAutomation`,
        `https://dflowautomation.com`
      ].join('\n'),
      'Reminder Type': '30-Minute Pre-Call Reminder',
      'Client Name': rem.clientName,
      'Client Email': rem.clientEmail,
      'Booking Date': rem.bookingDate,
      'Booking Time': `${rem.bookingTime} (Philippine Time)`,
      'Google Meet Link': rem.meetUrl
    };

    // Submit to client's email so they get the _autoresponse
    const res = await fetch(`https://formsubmit.co/ajax/${rem.clientEmail}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.ok) console.log('✅ 30-min reminder email sent to client:', rem.clientEmail);
    else console.warn('Reminder email response not OK:', res.status);
  } catch (err) {
    console.warn('Reminder email dispatch to client failed:', err);
  }
}

async function sendOwnerReminderEmail(rem) {
  try {
    const payload = {
      _subject: `⏰ REMINDER: Strategy Call with ${rem.clientName} in 30 Minutes`,
      _replyto: rem.clientEmail,
      _template: 'table',
      _captcha: 'false',
      'Reminder Type': '30-Minute Pre-Call Reminder — OWNER NOTIFICATION',
      'Client Name': rem.clientName,
      'Client Email': rem.clientEmail,
      'Booking Date': rem.bookingDate,
      'Booking Time': `${rem.bookingTime} (Philippine Time)`,
      'Google Meet Link': rem.meetUrl
    };

    const res = await fetch(`https://formsubmit.co/ajax/${OWNER_EMAIL}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.ok) console.log('✅ 30-min reminder sent to owner');
  } catch (err) {
    console.warn('Owner reminder dispatch failed:', err);
  }
}

/**
 * Called on every page load to process any pending reminders.
 * Sets timeouts for upcoming reminders, and fires overdue ones (within a 10-min grace window).
 */
function processScheduledReminders() {
  const reminders = getScheduledReminders();
  const now = Date.now();
  const GRACE_MS = 10 * 60 * 1000; // 10 minute grace period for missed reminders
  let changed = false;

  reminders.forEach(rem => {
    if (rem.sent) return;

    // If the booking itself has already passed, mark as expired
    if (rem.bookingEpoch && rem.bookingEpoch < now - GRACE_MS) {
      rem.sent = true; // expired, don't send
      changed = true;
      return;
    }

    const delay = rem.reminderEpoch - now;

    if (delay <= 0 && delay > -GRACE_MS) {
      // Overdue but within grace window — fire immediately
      fireReminder(rem.id);
    } else if (delay > 0) {
      // Schedule for the future
      setTimeout(() => fireReminder(rem.id), delay);
      console.log(`Restored reminder for ${rem.clientName}: fires in ${Math.round(delay / 60000)} min`);
    }
  });

  // Clean up old reminders (older than 24 hours past booking)
  const cleaned = reminders.filter(r => !r.bookingEpoch || r.bookingEpoch > now - 24 * 60 * 60 * 1000);
  if (cleaned.length !== reminders.length || changed) {
    saveScheduledReminders(cleaned);
  }

  // Request notification permission for browser notifications
  if ('Notification' in window && Notification.permission === 'default') {
    // We'll request when user interacts with the page
    document.addEventListener('click', function requestNotifPerm() {
      Notification.requestPermission();
      document.removeEventListener('click', requestNotifPerm);
    }, { once: true });
  }
}

/* ---- CLIENT CONFIRMATION EMAIL ----
   Sends a dedicated thank-you and confirmation email to the client
   via FormSubmit. This is a SEPARATE call from the owner notification
   to guarantee delivery to the client's inbox.
   ------------------------------------------------------------ */
async function sendClientConfirmationEmail(data, gcalLink) {
  try {
    const payload = {
      _subject: `✅ Booking Confirmed — Strategy Call on ${data.booking_date} at ${data.booking_time}`,
      _replyto: OWNER_EMAIL,
      _template: 'table',
      _captcha: 'false',
      _autoresponse: [
        `Hi ${data.from_name},`,
        ``,
        `Thank you for booking your Free Strategy Call with DFlowAutomation! 🎉`,
        ``,
        `Here are your confirmed booking details:`,
        ``,
        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
        `📅 Date: ${data.booking_date}`,
        `⏰ Time: ${data.booking_time} (Philippine Time)`,
        `⏱️ Duration: 30 minutes`,
        `📹 Google Meet: ${data.meet_url}`,
        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
        ``,
        `📌 Add to your Google Calendar:`,
        `${gcalLink}`,
        ``,
        `What to expect:`,
        `• Don Sufrir will review your questionnaire answers before the call`,
        `• We'll jump straight into high-impact automation recommendations`,
        `• You'll receive actionable next steps tailored to your business`,
        ``,
        `How to prepare:`,
        `• Have a list of your most time-consuming manual tasks ready`,
        `• Think about your automation goals for the next 90 days`,
        `• Prepare any questions about AI and automation workflows`,
        ``,
        `⏰ You will receive a reminder email 30 minutes before your call.`,
        ``,
        `Need to reschedule or have questions beforehand?`,
        `Simply reply to this email or contact ${OWNER_EMAIL}.`,
        ``,
        `Looking forward to speaking with you!`,
        ``,
        `Best regards,`,
        `Don Sufrir`,
        `AI Automation Specialist`,
        `DFlowAutomation`,
        `https://dflowautomation.com`
      ].join('\n'),
      'Confirmation For': data.from_name,
      'Client Email': data.from_email,
      'Booking Date': data.booking_date,
      'Booking Time': `${data.booking_time} (Philippine Time)`,
      'Google Meet Link': data.meet_url,
      'Google Calendar': gcalLink
    };

    // Submit TO the client's email address — FormSubmit sends the _autoresponse to the submitter
    const res = await fetch(`https://formsubmit.co/ajax/${data.from_email}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      console.log('✅ Client confirmation email dispatched to:', data.from_email);
      return true;
    } else {
      console.warn('Client confirmation response not OK:', res.status);
    }
  } catch (err) {
    console.warn('Client confirmation email dispatch failed:', err);
  }
  return false;
}

async function sendBookingNotification(data) {
  let sent = false;

  const gcalLink = buildGCalUrl({
    date: data.date_obj || data.booking_date,
    time: data.booking_time,
    name: data.from_name,
    email: data.from_email
  }, data.meet_url);

  // 1. Custom Webhook (if provided)
  if (!sent && BOOKING_WEBHOOK_URL) {
    try {
      const res = await fetch(BOOKING_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, gcal_link: gcalLink })
      });
      if (res.ok) {
        sent = true;
        console.log('Booking notification sent via Webhook');
      }
    } catch (err) {
      console.warn('Webhook dispatch error:', err);
    }
  }

  // 2. Automated Direct Dispatch to don@dflowautomation.com (Owner Notification)
  if (!sent) {
    try {
      const payload = {
        _subject: `📅 New Strategy Call: ${data.from_name} — ${data.booking_date} at ${data.booking_time}`,
        _replyto: data.from_email,
        _template: 'table',
        _captcha: 'false',
        'Client Name': data.from_name,
        'Client Email': data.from_email,
        'Client Phone': data.from_phone,
        'Booking Date': data.booking_date,
        'Booking Time': `${data.booking_time} (Philippine Time)`,
        'Google Meet Link': data.meet_url,
        'Add to Google Calendar': gcalLink,
        'Business Description': data.biz_desc,
        'Monthly Revenue / Team Size': data.revenue,
        'Role in Business': data.role,
        'Primary Process to Automate': data.top_process,
        'Current Process Steps': data.process_steps,
        'Hours Spent Weekly': data.hours_spent,
        'Current Cost / Impact': data.cost,
        'Tools Currently Used': data.tools_used,
        'Tool Connectivity / API Status': data.connectivity,
        'Preferred Platforms': data.platforms,
        'Data Volume': data.volume,
        'Security & Compliance': data.compliance,
        '90-Day Success Vision': data.success_vision,
        'Previous Automation Attempts': data.tried_before,
        'Budget Range': data.budget,
        'Desired Timeline': data.timeline,
        'Referral Source': data.referral,
        'Additional Notes': data.notes
      };

      const res = await fetch(`https://formsubmit.co/ajax/${OWNER_EMAIL}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        sent = true;
        console.log('✅ Owner booking notification dispatched to:', OWNER_EMAIL);
      }
    } catch (err) {
      console.warn('Owner email dispatch failed:', err);
    }
  }

  // 4. Dedicated Client Confirmation Email (always attempt, regardless of method above)
  sendClientConfirmationEmail(data, gcalLink);

  // 5. Schedule 30-minute reminder
  scheduleBookingReminder(data);

  return sent;
}

(function initBookCallForm() {
  const form = document.getElementById('bookCallForm');
  const successDiv = document.getElementById('bcfSuccess');
  const submitBtn = document.getElementById('bcSubmitBtn');

  if (!form) return;

  /* ---- VALIDATION ---- */
  function getVal(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }
  function showErr(id, msg) {
    const el = document.getElementById('err-' + id);
    if (el) { el.textContent = msg; }
    const field = document.getElementById(id);
    if (field) {
      field.closest('.form-group')?.classList.add('field-invalid');
      field.classList.add('shake');
      setTimeout(() => field.classList.remove('shake'), 400);
    }
  }
  function clearErr(id) {
    const el = document.getElementById('err-' + id);
    if (el) el.textContent = '';
    const field = document.getElementById(id);
    if (field) field.closest('.form-group')?.classList.remove('field-invalid');
  }
  function validateForm() {
    let valid = true;
    const checks = [
      { id: 'bc-name', check: v => v.length >= 2, msg: 'Please enter your full name.' },
      { id: 'bc-phone', check: v => v.length >= 7, msg: 'Please enter a valid phone number.' },
      { id: 'bc-email', check: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), msg: 'Please enter a valid email.' },
      { id: 'bc-biz-desc', check: v => v.length >= 10, msg: 'Please describe your business (min 10 chars).' },
      { id: 'bc-revenue', check: v => v !== '', msg: 'Please select an option.' },
      { id: 'bc-top-process', check: v => v.length >= 10, msg: 'Please describe the process (min 10 chars).' },
      { id: 'bc-budget', check: v => v !== '', msg: 'Please select a budget range.' },
    ];
    checks.forEach(({ id, check, msg }) => {
      const v = getVal(id);
      if (!check(v)) { showErr(id, msg); valid = false; }
      else clearErr(id);
    });
    if (!valid) {
      // Scroll to first error
      const firstErr = form.querySelector('.field-invalid');
      if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return valid;
  }

  /* ---- COLLECT FORM DATA ---- */
  function collectFormData() {
    const tools = [...document.querySelectorAll('input[name="tools"]:checked')].map(c => c.value).join(', ') || 'None selected';
    const platforms = [...document.querySelectorAll('input[name="platforms"]:checked')].map(c => c.value).join(', ') || 'None selected';
    const connectivity = document.querySelector('input[name="connectivity"]:checked')?.value || 'Not answered';
    return {
      from_name: getVal('bc-name'),
      from_email: getVal('bc-email'),
      from_phone: getVal('bc-phone'),
      biz_desc: getVal('bc-biz-desc'),
      revenue: getVal('bc-revenue'),
      role: getVal('bc-role') || 'Not specified',
      top_process: getVal('bc-top-process'),
      process_steps: getVal('bc-process-steps') || 'Not provided',
      hours_spent: getVal('bc-hours-spent') || 'Not provided',
      cost: getVal('bc-cost') || 'Not provided',
      tools_used: tools,
      connectivity,
      platforms,
      volume: getVal('bc-volume') || 'Not specified',
      compliance: getVal('bc-compliance') || 'None mentioned',
      success_vision: getVal('bc-success') || 'Not specified',
      tried_before: getVal('bc-tried') || 'Not specified',
      budget: getVal('bc-budget'),
      timeline: getVal('bc-timeline') || 'Not specified',
      referral: getVal('bc-referral') || 'Not specified',
      notes: getVal('bc-notes') || 'None',
      to_email: OWNER_EMAIL,
      reply_to: getVal('bc-email'),
    };
  }

  /* ---- FORM SUBMIT ---- */
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    // Show loading state
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Initializing Scheduler...';
    submitBtn.classList.add('loading');

    const data = collectFormData();

    // Small delay for UX transition
    await new Promise(r => setTimeout(r, 800));

    // Save temporary data to merge date/time later on final confirmation
    window.tempBookingData = data;
    
    // Save user's display name to Local Storage for the community chat
    try {
      localStorage.setItem('cc_user_name', data.from_name);
    } catch (err) {
      console.warn('Error saving user name to local storage:', err);
    }

    // Show success & slide calendar
    form.style.display = 'none';
    successDiv.style.display = 'block';
    document.getElementById('bcfSuccessName').textContent = data.from_name;
    document.getElementById('bcfSuccessEmail').textContent = data.from_email;

    // Scroll to success
    successDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // Init calendar with user data
    initCalendarWidget(data.from_name, data.from_email);
  });

  /* ---- RESET ---- */
  window.resetBookCallForm = function () {
    form.reset();
    form.style.display = 'block';
    successDiv.style.display = 'none';
    submitBtn.innerHTML = '<i class="fas fa-calendar-check"></i> Submit & Book My Strategy Call';
    submitBtn.classList.remove('loading');
    // Clear all error states
    document.querySelectorAll('.field-err').forEach(el => el.textContent = '');
    document.querySelectorAll('.field-invalid').forEach(el => el.classList.remove('field-invalid'));
  };

  /* ---- LIVE VALIDATION on blur ---- */
  ['bc-name', 'bc-phone', 'bc-email', 'bc-biz-desc', 'bc-revenue', 'bc-top-process', 'bc-budget'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('blur', () => {
      // re-run just this field's check
      if (el.value.trim()) clearErr(id);
    });
    el.addEventListener('input', () => {
      if (el.value.trim()) clearErr(id);
    });
  });

})();


/* =============================================
   7b. CALENDAR BOOKING WIDGET
   ============================================= */
function initCalendarWidget(userName, userEmail) {
  const gridEl = document.getElementById('calGrid');
  const timesEl = document.getElementById('calTimes');
  const dateLabel = document.getElementById('calDateLabel');
  const slotsEl = document.getElementById('calSlots');
  const bookedEl = document.getElementById('calBooked');
  const bookedMsg = document.getElementById('calBookedMsg');
  const monthLabel = document.getElementById('calMonthLabel');
  const prevBtn = document.getElementById('calPrev');
  const nextBtn = document.getElementById('calNext');
  const gcalBtn = document.getElementById('calAddToGcal');
  const icsBtn = document.getElementById('calDownloadIcs');
  const resetBtn = document.getElementById('bcfReset');

  if (!gridEl) return;

  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  const DAYS_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const TIME_SLOTS = ['9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM',
    '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM'];

  let today = new Date();
  let viewYear = today.getFullYear();
  let viewMonth = today.getMonth();
  let selectedDate = null;
  let selectedTime = null;
  let bookedData = {};

  function renderCalendar() {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    monthLabel.textContent = `${MONTHS[viewMonth]} ${viewYear}`;
    gridEl.innerHTML = '';

    // Empty cells before first day
    for (let i = 0; i < firstDay; i++) {
      const blank = document.createElement('div');
      blank.className = 'cal-day empty';
      gridEl.appendChild(blank);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const dayDate = new Date(viewYear, viewMonth, d);
      const dayOfWeek = dayDate.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      const isPast = dayDate < new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const isToday = d === today.getDate() && viewMonth === today.getMonth() && viewYear === today.getFullYear();
      const dateKey = getDateKey(dayDate);
      const dayBookings = getBookedSlots()[dateKey] || [];
      const isFullyBooked = dayBookings.length >= 2;

      const cell = document.createElement('div');
      cell.textContent = d;
      cell.className = 'cal-day';

      if (isPast || isWeekend) {
        cell.classList.add('disabled');
      } else if (isFullyBooked) {
        cell.classList.add('disabled', 'fully-booked');
        cell.title = 'Fully Booked (Max 2 calls/day policy reached)';
      } else {
        cell.classList.add('available');
        if (dayBookings.length === 1) {
          cell.classList.add('has-booking');
          cell.title = `1 call booked (${dayBookings[0]}) — 1 slot remaining (min 2h buffer)`;
        }
        if (isToday) cell.classList.add('today');
        cell.addEventListener('click', () => selectDate(d, dayDate));
      }
      if (selectedDate && selectedDate.getDate() === d &&
        selectedDate.getMonth() === viewMonth &&
        selectedDate.getFullYear() === viewYear) {
        cell.classList.add('selected');
      }
      gridEl.appendChild(cell);
    }
  }

  function selectDate(d, dayDate) {
    selectedDate = dayDate;
    selectedTime = null;
    renderCalendar();

    const dateKey = getDateKey(dayDate);
    const dayBookings = getBookedSlots()[dateKey] || [];

    // Show time slots
    const opts = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateLabel.textContent = dayDate.toLocaleDateString('en-US', opts);
    timesEl.style.display = 'block';
    bookedEl.style.display = 'none';
    timesEl.scrollIntoView({ behavior: 'smooth', block: 'center' });

    if (dayBookings.length >= 2) {
      slotsEl.innerHTML = `
        <div class="cal-no-slots" style="grid-column: 1 / -1;">
          <i class="fas fa-calendar-times" style="font-size: 1.6rem; color: #ef4444; margin-bottom: 8px; display: block;"></i>
          <strong>Fully Booked for ${dayDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</strong><br>
          We accept a maximum of 2 strategy calls per day. Please choose another date on the calendar above.
        </div>`;
      return;
    }

    let availableCount = 0;
    const slotsHtml = TIME_SLOTS.map(t => {
      const check = isSlotAvailable(dateKey, t);
      if (check.available) {
        availableCount++;
        return `<div class="cal-slot" data-time="${t}"><span class="slot-time">${t}</span></div>`;
      } else {
        const badge = check.reason === 'already_booked' ? 'Booked' : '2h buffer';
        const tooltip = check.reason === 'already_booked' ?
          'This slot is already booked' :
          `Unavailable: Must be at least 2 hours apart from existing call at ${check.conflictWith}`;
        return `
          <div class="cal-slot disabled" data-time="${t}" title="${tooltip}">
            <span class="slot-time">${t}</span>
            <small class="slot-badge">${badge}</small>
          </div>`;
      }
    }).join('');

    if (availableCount === 0) {
      slotsEl.innerHTML = `
        <div class="cal-no-slots" style="grid-column: 1 / -1;">
          <i class="fas fa-exclamation-triangle" style="font-size: 1.6rem; color: #f59e0b; margin-bottom: 8px; display: block;"></i>
          <strong>No Remaining Slots Available</strong><br>
          An existing call is scheduled at <strong>${dayBookings.join(', ')}</strong>.<br>
          Due to the 2-hour minimum spacing buffer, no further slots can be booked on this date. Please select another date.
        </div>`;
    } else {
      slotsEl.innerHTML = slotsHtml;
      slotsEl.querySelectorAll('.cal-slot:not(.disabled)').forEach(slot => {
        slot.addEventListener('click', () => {
          slotsEl.querySelectorAll('.cal-slot').forEach(s => s.classList.remove('selected'));
          slot.classList.add('selected');
          selectedTime = slot.dataset.time;
          setTimeout(() => confirmBooking(), 400);
        });
      });
    }
  }

  function generateMeetLink() {
    const letters = 'abcdefghijklmnopqrstuvwxyz';
    const randPart = (len) => Array.from({ length: len }, () => letters[Math.floor(Math.random() * letters.length)]).join('');
    return `https://meet.google.com/${randPart(3)}-${randPart(4)}-${randPart(3)}`;
  }

  function confirmBooking() {
    if (!selectedDate || !selectedTime) return;
    const dateKey = getDateKey(selectedDate);

    // Rule validation check
    const check = isSlotAvailable(dateKey, selectedTime);
    if (!check.available) {
      let alertMsg = 'This time slot is no longer available.';
      if (check.reason === 'already_booked') {
        alertMsg = 'This slot has already been booked on this day. Please select another time.';
      } else if (check.reason === 'buffer_conflict') {
        alertMsg = `Calls must be at least 2 hours apart from existing bookings (${check.conflictWith}). Please select another time.`;
      } else if (check.reason === 'day_full') {
        alertMsg = 'This day is already fully booked (maximum 2 calls per day). Please select another date.';
      }
      alert(alertMsg);
      selectDate(selectedDate.getDate(), selectedDate);
      return;
    }

    // Persist booking
    saveBookedSlot(dateKey, selectedTime);

    // Broadcast booking creation to other tabs & peers
    if (typeof window.broadcastBookingCreated === 'function') {
      window.broadcastBookingCreated(dateKey, selectedTime, userName);
    }

    const opts = { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' };
    const dateStr = selectedDate.toLocaleDateString('en-US', opts);
    bookedData = { date: dateStr, time: selectedTime, name: userName, email: userEmail, dateObj: selectedDate };

    bookedMsg.textContent = `Your 30-minute strategy call is scheduled for ${dateStr} at ${selectedTime} (Philippine Time).`;

    // Generate dynamic Meet URL
    const meetUrl = generateMeetLink();
    const meetLinkEl = document.getElementById('calMeetLink');
    if (meetLinkEl) {
      meetLinkEl.href = meetUrl;
      meetLinkEl.innerHTML = `<i class="fas fa-video"></i> ${meetUrl.replace('https://', '')}`;
    }

    timesEl.style.display = 'none';
    bookedEl.style.display = 'block';
    bookedEl.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Update "Add to Google Calendar" link
    if (gcalBtn) {
      const gcalUrl = buildGCalUrl({ date: selectedDate, time: selectedTime, name: userName, email: userEmail }, meetUrl);
      gcalBtn.onclick = () => window.open(gcalUrl, '_blank', 'noopener,noreferrer');
    }

    // Update "Download .ICS Invite" button
    if (icsBtn) {
      icsBtn.onclick = () => downloadIcsFile({ date: selectedDate, time: selectedTime, name: userName, email: userEmail }, meetUrl);
    }

    // Trigger community chat notification
    if (typeof window.triggerBookingNotification === 'function') {
      window.triggerBookingNotification(userName, selectedTime, selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
    }

    // Dispatch confirmation email to both client and Don Sufrir
    const bookingPayload = window.tempBookingData ? { ...window.tempBookingData } : {
      from_name: userName,
      from_email: userEmail,
      from_phone: 'N/A',
      biz_desc: 'Direct calendar booking'
    };
    bookingPayload.booking_date = dateStr;
    bookingPayload.booking_time = selectedTime;
    bookingPayload.meet_url = meetUrl;
    bookingPayload.date_obj = selectedDate;

    // Send automated email notifications
    sendBookingNotification(bookingPayload);

    // Save as last booked data and clear temp
    window.lastBookedData = bookingPayload;
    window.tempBookingData = null;
  }

  window.refreshBookingCalendar = function () {
    renderCalendar();
    if (selectedDate && timesEl.style.display !== 'none') {
      selectDate(selectedDate.getDate(), selectedDate);
    }
  };

  // Month navigation
  if (prevBtn) prevBtn.addEventListener('click', () => {
    if (viewMonth === 0) { viewMonth = 11; viewYear--; }
    else viewMonth--;
    // Don't navigate before current month
    if (viewYear < today.getFullYear() || (viewYear === today.getFullYear() && viewMonth < today.getMonth())) {
      viewMonth = today.getMonth(); viewYear = today.getFullYear();
    }
    renderCalendar();
  });
  if (nextBtn) nextBtn.addEventListener('click', () => {
    if (viewMonth === 11) { viewMonth = 0; viewYear++; }
    else viewMonth++;
    renderCalendar();
  });
  if (resetBtn) resetBtn.addEventListener('click', () => { window.resetBookCallForm(); });

  renderCalendar();
}


// Process any scheduled booking reminders on every page load
try { processScheduledReminders(); } catch (err) { console.warn('Reminder processing error:', err); }


/* =============================================
   8. FAQ ACCORDION
   ============================================= */
(function initFAQ() {
  document.querySelectorAll('.faq-item').forEach(item => {
    const question = item.querySelector('.faq-question');
    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      // Close all
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });
})();


/* =============================================
   9. CONTACT FORM
   ============================================= */
(function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  function escapeHtmlText(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const nameEl = document.getElementById('c-name');
    const emailEl = document.getElementById('c-email');
    const subjectEl = document.getElementById('c-subject');
    const messageEl = document.getElementById('c-message');

    const name = nameEl ? nameEl.value.trim() : '';
    const email = emailEl ? emailEl.value.trim() : '';
    const subjectRaw = subjectEl ? subjectEl.value.trim() : '';
    const message = messageEl ? messageEl.value.trim() : '';

    if (!name || !email || !message) {
      return;
    }

    const subject = subjectRaw || `Automation Inquiry from ${name}`;
    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
    const mailtoUrl = `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    window.location.href = mailtoUrl;

    let statusEl = document.getElementById('contactFormStatus');
    if (!statusEl) {
      statusEl = document.createElement('div');
      statusEl.id = 'contactFormStatus';
      statusEl.className = 'privacy-note';
      statusEl.style.marginTop = '14px';
      statusEl.style.textAlign = 'left';
      form.appendChild(statusEl);
    }

    statusEl.innerHTML = `
      <p style="margin-bottom:8px;color:var(--clr-text);">
        <i class="fas fa-envelope-open-text" style="color:var(--clr-accent);margin-right:6px;"></i>
        Your email client should open with a pre-filled message for <strong>${escapeHtmlText(name)}</strong>.
      </p>
      <p style="margin-bottom:0;">
        If it didn't open automatically, email <a href="${mailtoUrl}">${OWNER_EMAIL}</a> directly or
        <a href="/#book-call">Book a Call</a>.
      </p>
    `;

    const btn = form.querySelector('button[type="submit"]');
    if (btn) {
      btn.innerHTML = '<i class="fas fa-check"></i> Opening Email Client...';
      setTimeout(() => {
        btn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
      }, 3000);
    }
  });
})();


/* =============================================
   10. CHATBOT AI ASSISTANT
   ============================================= */
(function initChatbot() {
  const bubble = document.getElementById('chatbotBubble');
  const window_ = document.getElementById('chatbotWindow');
  if (!bubble || !window_) return;
  const closeBtn = document.getElementById('chatbotClose');
  const messages = document.getElementById('chatbotMessages');
  const input = document.getElementById('chatbotInput');
  const sendBtn = document.getElementById('chatbotSend');
  const quickReplies = document.getElementById('quickReplies');
  let isOpen = false;

  // Knowledge base for the chatbot
  const KB = {
    services: "Don offers: **AI Agent Development**, **Workflow Automation** (n8n, Make.com, Zapier), **CRM Integration** (GoHighLevel, HubSpot), **AI Chatbot Development** (FB, WhatsApp, web), **API Integration**, and **Business Process Optimization**.",
    pricing: "Pricing depends on project scope. Simple automations start at **$500**, complex AI agent systems or CRM builds range from **$1,000–$10,000+**, and optional monthly retainers are **$300–$500/month**. Book a free call for a transparent quote with no obligation.",
    tools: "Don works with: **n8n** (self-hosted), **Make.com**, **Zapier**, **OpenAI/Claude APIs**, **GoHighLevel**, **HubSpot**, **Airtable**, **Google Workspace**, **Slack**, **Facebook Messenger API**, **WhatsApp Business API**, and many more.",
    start: "Getting started is easy! Just **book a free 30-minute call** using the Book a Call section above. We'll map out your automation roadmap and give you an ROI estimate — completely free and no obligation.",
    timeline: "Simple automations: **3–7 days**. Complex AI agent systems or full CRM builds: **2–6 weeks**. Don always provides clear timelines before starting any project.",
    support: "Yes! Don offers **monthly retainer plans ($300–$500/month)** for maintenance, monitoring, and updates. He also offers one-time support packages for smaller needs.",
    roi: "Most clients see ROI within **30–60 days**. Typical results: 10–40 hours/week saved, 30–70% reduction in errors, 2–5x faster lead response times.",
    location: "Don is based in the **Philippines 🇵🇭** and works with clients **worldwide remotely**. He's available across multiple time zones.",
    contact: "You can reach Don at **don@dflowautomation.com** or book a free call using the form above. He responds within 24 hours.",
    n8n: "n8n is an open-source workflow automation tool. Don is an **n8n expert** and can self-host it on your server for maximum data security and control.",
    make: "Make.com (formerly Integromat) is a visual automation platform. Don has built hundreds of Make.com scenarios for businesses of all sizes.",
    zapier: "Zapier is the most popular automation tool. Don uses it for quick integrations and is a certified Zapier expert.",
    highlevel: "GoHighLevel is a comprehensive CRM and marketing automation platform. Don has extensive experience building custom solutions on top of GoHighLevel for businesses of all sizes.",
    booking: "That's great! If you're ready to get started, 👆 Click the 'Book a Call' button above!",
    default: "That's a great question! I'd recommend **booking a free call** with Don to get a detailed answer tailored to your business. He's super responsive and will walk you through everything. 👆 Click the 'Book a Call' button above!",
  };

  function matchKB(msg) {
    const m = msg.toLowerCase();
    if (m.match(/service|offer|do you|help|what can/)) return KB.services;
    if (m.match(/pric|cost|how much|rate|fee|charge/)) return KB.pricing;
    if (m.match(/tool|platform|software|n8n|make|zapier/)) return KB.tools;
    if (m.match(/start|begin|first|get start|onboard/)) return KB.start;
    if (m.match(/time|long|fast|days|weeks|turnaround/)) return KB.timeline;
    if (m.match(/support|maintain|after|retainer|ongoing/)) return KB.support;
    if (m.match(/roi|return|save|hours|worth|result/)) return KB.roi;
    if (m.match(/where|location|country|timezone|based/)) return KB.location;
    if (m.match(/contact|email|reach|message|facebook/)) return KB.contact;
    if (m.match(/n8n/)) return KB.n8n;
    if (m.match(/make\.?com|make/)) return KB.make;
    if (m.match(/zapier/)) return KB.zapier;
    if (m.match(/gohighlevel|highlevel|gohighlevel/)) return KB.highlevel;
    if (m.match(/book|call|schedule|appointment/)) return KB.booking;
    if (m.match(/hi|hello|hey|howdy/))
      return "👋 Hi there! I'm Don's AI assistant. How can I help you today? Ask me about his services, pricing, tools, or how to get started!";
    return KB.default;
  }

  function formatResponse(text) {
    return text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  }

  function appendMsg(text, role) {
    const div = document.createElement('div');
    div.className = `chat-msg ${role}`;
    div.innerHTML = `<div class="chat-bubble">${formatResponse(text)}</div>`;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
    return div;
  }

  function showTyping() {
    const div = document.createElement('div');
    div.className = 'chat-msg bot chat-typing';
    div.innerHTML = `<div class="chat-bubble"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div>`;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
    return div;
  }

  function respond(userMsg) {
    const typing = showTyping();
    const delay = 600 + Math.random() * 800;
    setTimeout(() => {
      typing.remove();
      const response = matchKB(userMsg);
      appendMsg(response, 'bot');
      // Show quick replies again after response
      quickReplies.style.display = 'flex';
    }, delay);
  }

  function sendMessage() {
    const msg = input.value.trim();
    if (!msg) return;
    appendMsg(msg, 'user');
    input.value = '';
    quickReplies.style.display = 'none';
    respond(msg);
  }

  sendBtn.addEventListener('click', sendMessage);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') sendMessage(); });

  document.querySelectorAll('.quick-reply').forEach(btn => {
    btn.addEventListener('click', () => {
      const msg = btn.dataset.msg;
      appendMsg(msg, 'user');
      quickReplies.style.display = 'none';
      respond(msg);
    });
  });

  bubble.addEventListener('click', () => {
    isOpen = !isOpen;
    window_.classList.toggle('open', isOpen);
    if (isOpen) input.focus();
  });

  closeBtn.addEventListener('click', () => {
    isOpen = false;
    window_.classList.remove('open');
  });
})();


/* =============================================
   11. BACK TO TOP
   ============================================= */
const backToTopBtn = document.getElementById('backToTop');
if (backToTopBtn) {
  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}


/* =============================================
   12. SMOOTH SCROLL FOR ALL ANCHOR LINKS
   ============================================= */
document.querySelectorAll('a[href^="#"], a[href^="/#"]').forEach(a => {
  a.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (!href || href === '#') return;
    const isHome = window.location.pathname === '/' || window.location.pathname.endsWith('/index.html');
    if (href.startsWith('/#') && !isHome) return;
    const hash = href.startsWith('/#') ? href.slice(1) : href;
    if (!hash || hash === '#') return;
    const target = document.querySelector(hash);
    if (target) {
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});


/* =============================================
   13. NAVBAR ACTIVE LINK STYLE (CSS inject)
   ============================================= */
const style = document.createElement('style');
style.textContent = `
  .nav-links a.active {
    color: var(--clr-primary) !important;
    background: rgba(168,85,247,0.08);
  }
`;
document.head.appendChild(style);


/* =============================================
   14. PROJECT GRID ANIMATION ON FILTER
   ============================================= */
(function initGridTransitions() {
  const grid = document.getElementById('projectsGrid');
  if (grid) {
    grid.style.opacity = '1';
    grid.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
  }
})();

/* =============================================
   15. 3D ROBOT MODEL MOUSE TRACKING
   ============================================= */
(function initRobotHeadTracking() {
  const models = [
    document.getElementById('robot3dModel'),
    document.getElementById('robot3dModelHeader')
  ].filter(Boolean);

  if (models.length === 0) return;

  window.addEventListener('mousemove', (e) => {
    models.forEach(model => {
      const rect = model.getBoundingClientRect();
      const modelX = rect.left + rect.width / 2;
      const modelY = rect.top + rect.height / 2;

      const deltaX = e.clientX - modelX;
      const deltaY = e.clientY - modelY;
      const dist = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

      if (dist === 0) return;

      const rad = Math.atan2(deltaY, deltaX);

      // Max rotation in degrees
      const maxRotation = 30;
      const rotationFactor = Math.min(dist / 400, 1);
      const angleVal = rotationFactor * maxRotation;

      const angleY = Math.cos(rad) * angleVal;
      const angleX = -Math.sin(rad) * angleVal;

      model.style.transform = `rotateX(${angleX}deg) rotateY(${angleY}deg)`;
    });
  });
})();


/* =============================================
   16. COMMUNITY CHAT SYSTEM
   ============================================= */
(function initCommunityChat() {
  const chatWindow = document.getElementById('communityChatWindow');
  const chatToggleBtns = [
    document.getElementById('navbarChatBtn'),
    document.getElementById('mobileChatBtn')
  ].filter(Boolean);
  const closeBtn = document.getElementById('ccCloseBtn');
  const inputForm = document.getElementById('ccInputForm');
  const messageInput = document.getElementById('ccMessageInput');
  const messagesContainer = document.getElementById('ccMessages');

  // AI assistant window so we can close it when community chat opens
  const aiWindow = document.getElementById('chatbotWindow');

  if (!chatWindow) return;

  // URL-based reset check (?clear=true)
  if (window.location.search.includes('clear=true')) {
    try {
      localStorage.removeItem('cc_messages');
      localStorage.removeItem('cc_user_name');
      // Clean query parameter from URL bar
      window.history.replaceState({}, document.title, window.location.pathname);
    } catch (e) {
      console.warn('Could not clear local storage:', e);
    }
  }

  // Load and render past messages from Local Storage
  let savedMessages = [];
  try {
    const raw = localStorage.getItem('cc_messages');
    if (raw) savedMessages = JSON.parse(raw);
  } catch (err) {
    console.warn('Error reading chat messages from local storage:', err);
  }

  if (messagesContainer) {
    // Render initial system welcome log
    messagesContainer.innerHTML = '<div class="cc-status-log">Connected to #general. Welcome to the Community Chat!</div>';

    // Render stored history
    savedMessages.forEach(msg => {
      renderChatMessage(msg);
    });

    // Scroll to end of list
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  function renderChatMessage(msg) {
    if (!messagesContainer || !msg) return;
    const msgEl = document.createElement('div');
    if (msg.type === 'system') {
      msgEl.className = 'cc-status-log';
      msgEl.style.background = 'rgba(168, 85, 247, 0.08)';
      msgEl.style.border = '1px solid rgba(168, 85, 247, 0.2)';
      msgEl.style.color = 'var(--clr-primary)';
      msgEl.style.fontWeight = '600';
      msgEl.innerHTML = `<i class="fas fa-calendar-check" style="margin-right: 6px;"></i> ${msg.text}`;
    } else {
      let author = msg.author || 'user001';
      if (author === 'You (Visitor)') author = 'user001';

      let letter = msg.avatarLetter || '001';
      if (letter === 'YO') letter = '001';

      msgEl.className = 'cc-msg';
      msgEl.innerHTML = `
        <div class="cc-avatar" style="background-color: ${msg.avatarBg || '#c084fc'}; color: ${msg.avatarText || '#581c87'};">${escapeHTML(letter)}</div>
        <div class="cc-msg-content">
          <div class="cc-msg-meta">
            <span class="cc-author">${escapeHTML(author)}</span>
            <span class="cc-time">${escapeHTML(msg.time || 'Just now')}</span>
          </div>
          <p class="cc-text">${escapeHTML(msg.text)}</p>
        </div>
      `;
    }
    messagesContainer.appendChild(msgEl);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  // Toggle chat window (lazy-loads MQTT + geo marquee only on first open)
  let chatServicesStarted = false;
  function ensureChatServicesStarted() {
    if (chatServicesStarted) return;
    chatServicesStarted = true;
    broadcastPresence({ type: 'join', id: myTabId, userNum: myUserNum, ts: Date.now() }, false);
    connectMqtt();
    loadGeoMarquee();
    setInterval(() => {
      broadcastPresence({ type: 'ping', id: myTabId, userNum: myUserNum, ts: Date.now() }, true);
    }, 6000);
  }

  chatToggleBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = chatWindow.classList.contains('open');
      if (isOpen) {
        chatWindow.classList.remove('open');
      } else {
        // Close AI assistant if open
        if (aiWindow) aiWindow.classList.remove('open');
        chatWindow.classList.add('open');
        ensureChatServicesStarted();
        // Scroll to bottom of message feed
        if (messagesContainer) {
          setTimeout(() => {
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
          }, 100);
        }
      }
    });
  });

  // Close chat window
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      chatWindow.classList.remove('open');
    });
  }

  // Prevent closing when clicking inside the window
  chatWindow.addEventListener('click', (e) => {
    e.stopPropagation();
  });

  // Close when clicking anywhere else on page
  document.addEventListener('click', () => {
    chatWindow.classList.remove('open');
  });

  function escapeHTML(str) {
    if (!str) return '';
    return String(str).replace(/[&<>'"]/g,
      tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
  }

  // =========================================================================
  // REAL-TIME PRESENCE & CHAT SYNCHRONIZATION ENGINE
  // =========================================================================
  const myTabId = 'tab_' + Math.random().toString(36).substring(2, 9) + '_' + Date.now();
  const PRESENCE_TOPIC = 'dflowautomation/portfolio/presence';
  const CHAT_TOPIC = 'dflowautomation/portfolio/chat';

  // Distinct user identification (e.g. user001, user002, etc.)
  const userColorPalettes = [
    { bg: '#fed7aa', text: '#7c2d12' }, // amber
    { bg: '#c084fc', text: '#581c87' }, // purple
    { bg: '#93c5fd', text: '#1e3a8a' }, // blue
    { bg: '#86efac', text: '#14532d' }, // green
    { bg: '#fca5a5', text: '#7f1d1d' }, // red
    { bg: '#fde047', text: '#713f12' }, // yellow
    { bg: '#f472b6', text: '#831843' }, // pink
    { bg: '#67e8f9', text: '#164e63' }, // cyan
    { bg: '#cbd5e1', text: '#1e293b' }  // slate
  ];

  function getUserPalette(userNum) {
    const idx = Math.abs((userNum || 1) - 1) % userColorPalettes.length;
    return userColorPalettes[idx];
  }

  function formatUserNum(num) {
    return String(num || 1).padStart(3, '0');
  }

  let myUserNum = null;
  try {
    const cachedNum = sessionStorage.getItem('cc_user_num');
    if (cachedNum && !isNaN(parseInt(cachedNum, 10))) {
      myUserNum = parseInt(cachedNum, 10);
    }
  } catch (e) {}

  const activeTabs = new Map();

  function assignUserNumber() {
    const taken = new Set();
    for (const [id, info] of activeTabs.entries()) {
      if (id !== myTabId && info && info.userNum) {
        taken.add(info.userNum);
      }
    }
    if (myUserNum && taken.has(myUserNum)) {
      myUserNum = null;
    }
    if (!myUserNum) {
      let candidate = 1;
      while (taken.has(candidate)) {
        candidate++;
      }
      myUserNum = candidate;
      try {
        sessionStorage.setItem('cc_user_num', myUserNum);
      } catch (e) {}
    }
  }

  assignUserNumber();
  activeTabs.set(myTabId, { ts: Date.now(), userNum: myUserNum });

  function getMyUserTag() {
    assignUserNumber();
    return 'user' + formatUserNum(myUserNum);
  }

  // BroadcastChannel for instant same-browser profile sync
  let localBcPresence = null;
  let localBcChat = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      localBcPresence = new BroadcastChannel('dflow_portfolio_presence_bc');
      localBcChat = new BroadcastChannel('dflow_portfolio_chat_bc');
    }
  } catch (e) {
    console.warn('BroadcastChannel not available:', e);
  }

  function updateOnlineCounts() {
    const now = Date.now();
    for (const [id, info] of activeTabs.entries()) {
      const ts = typeof info === 'object' && info.ts ? info.ts : info;
      if (id !== myTabId && now - ts > 14000) {
        activeTabs.delete(id);
      }
    }

    const count = Math.max(1, activeTabs.size);
    const onlineCountEl = document.getElementById('onlineCount');
    const onlineCountMobileEl = document.getElementById('onlineCountMobile');
    const ccViewingCountEl = document.getElementById('ccViewingCount');

    if (onlineCountEl) onlineCountEl.textContent = count;
    if (onlineCountMobileEl) onlineCountMobileEl.textContent = count;
    if (ccViewingCountEl) ccViewingCountEl.textContent = count;
  }

  let mqttClient = null;

  function broadcastPresence(payload, sendToMqtt = true) {
    if (localBcPresence) {
      try { localBcPresence.postMessage(payload); } catch (e) {}
    }
    if (sendToMqtt && mqttClient && typeof mqttClient.isConnected === 'function' && mqttClient.isConnected()) {
      try {
        const msg = new Paho.MQTT.Message(JSON.stringify(payload));
        msg.destinationName = PRESENCE_TOPIC;
        msg.qos = 0;
        mqttClient.send(msg);
      } catch (e) {}
    }
  }

  function broadcastChat(payload) {
    if (localBcChat) {
      try { localBcChat.postMessage(payload); } catch (e) {}
    }
    if (mqttClient && typeof mqttClient.isConnected === 'function' && mqttClient.isConnected()) {
      try {
        const msg = new Paho.MQTT.Message(JSON.stringify(payload));
        msg.destinationName = CHAT_TOPIC;
        msg.qos = 0;
        mqttClient.send(msg);
      } catch (e) {}
    }
  }

  function handlePresenceMessage(data) {
    if (!data || !data.id || data.id === myTabId) return;

    if (data.type === 'join' || data.type === 'ping' || data.type === 'pong') {
      activeTabs.set(data.id, { ts: Date.now(), userNum: data.userNum });
      updateOnlineCounts();

      // Resolve collision if peer has the same user number
      if (data.userNum && data.userNum === myUserNum) {
        if (myTabId > data.id) {
          assignUserNumber();
          activeTabs.set(myTabId, { ts: Date.now(), userNum: myUserNum });
          broadcastPresence({ type: 'ping', id: myTabId, userNum: myUserNum, ts: Date.now() }, true);
        }
      }

      if (data.type === 'join') {
        // Reply with pong so newly joined tab registers us instantly with our userNum
        broadcastPresence({ type: 'pong', id: myTabId, userNum: myUserNum, ts: Date.now() }, true);
      }
    } else if (data.type === 'leave') {
      activeTabs.delete(data.id);
      updateOnlineCounts();
    }
  }

  function handleIncomingChat(payload) {
    if (!payload || payload.senderTabId === myTabId) return;

    if (payload.type === 'user_msg' && payload.msg) {
      const exists = savedMessages.some(m => m.id && m.id === payload.msg.id);
      if (!exists) {
        savedMessages.push(payload.msg);
        try {
          localStorage.setItem('cc_messages', JSON.stringify(savedMessages.slice(-50)));
        } catch (e) {}
        renderChatMessage(payload.msg);
      }
    } else if (payload.type === 'booking_notice') {
      const exists = savedMessages.some(m => m.id && m.id === payload.id);
      if (!exists) {
        const sysMsg = {
          id: payload.id,
          type: 'system',
          text: payload.textContent
        };
        savedMessages.push(sysMsg);
        try {
          localStorage.setItem('cc_messages', JSON.stringify(savedMessages.slice(-50)));
        } catch (e) {}
        renderChatMessage(sysMsg);

        if (chatWindow && !chatWindow.classList.contains('open')) {
          if (aiWindow) aiWindow.classList.remove('open');
          chatWindow.classList.add('open');
        }
      }
    } else if (payload.type === 'booking_slot_reserved') {
      if (payload.dateKey && payload.time) {
        saveBookedSlot(payload.dateKey, payload.time);
        if (typeof window.refreshBookingCalendar === 'function') {
          window.refreshBookingCalendar();
        }
      }
    }
  }

  if (localBcPresence) {
    localBcPresence.onmessage = (evt) => handlePresenceMessage(evt.data);
  }
  if (localBcChat) {
    localBcChat.onmessage = (evt) => handleIncomingChat(evt.data);
  }

  // Load Paho MQTT library dynamically if not yet available
  function ensureMqttClient() {
    if (window.Paho && window.Paho.MQTT) {
      return Promise.resolve(window.Paho.MQTT);
    }
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/paho-mqtt/1.0.1/mqttws31.min.js';
      script.onload = () => {
        if (window.Paho && window.Paho.MQTT) resolve(window.Paho.MQTT);
        else reject(new Error('Paho MQTT not defined'));
      };
      script.onerror = () => {
        const fallback = document.createElement('script');
        fallback.src = 'https://cdn.jsdelivr.net/npm/paho-mqtt@1.1.0/paho-mqtt.min.js';
        fallback.onload = () => {
          if (window.Paho && window.Paho.MQTT) resolve(window.Paho.MQTT);
          else reject(new Error('Paho fallback failed'));
        };
        fallback.onerror = reject;
        document.head.appendChild(fallback);
      };
      document.head.appendChild(script);
    });
  }

  const mqttBrokers = [
    { host: 'broker.hivemq.com', port: 8884, path: '/mqtt' },
    { host: 'broker.emqx.io', port: 8084, path: '/mqtt' }
  ];
  let currentBrokerIndex = 0;

  async function connectMqtt() {
    try {
      await ensureMqttClient();
    } catch (err) {
      console.warn('Real-time MQTT client unavailable; using local presence fallback.', err);
      return;
    }

    const broker = mqttBrokers[currentBrokerIndex];
    try {
      const client = new Paho.MQTT.Client(broker.host, broker.port, broker.path, myTabId);
      mqttClient = client;

      // Last Will and Testament: broker will publish leave if tab crashes or closes abruptly
      const willMsg = new Paho.MQTT.Message(JSON.stringify({ type: 'leave', id: myTabId }));
      willMsg.destinationName = PRESENCE_TOPIC;
      willMsg.qos = 0;
      willMsg.retained = false;

      client.onConnectionLost = (responseObject) => {
        console.warn('Presence connection lost:', responseObject.errorMessage);
        currentBrokerIndex = (currentBrokerIndex + 1) % mqttBrokers.length;
        setTimeout(connectMqtt, 3000);
      };

      client.onMessageArrived = (message) => {
        try {
          const topic = message.destinationName;
          const data = JSON.parse(message.payloadString);
          if (topic === PRESENCE_TOPIC) {
            handlePresenceMessage(data);
          } else if (topic === CHAT_TOPIC) {
            handleIncomingChat(data);
          }
        } catch (e) {
          console.warn('Error reading realtime message:', e);
        }
      };

      client.connect({
        useSSL: true,
        timeout: 5,
        keepAliveInterval: 30,
        cleanSession: true,
        willMessage: willMsg,
        onSuccess: () => {
          client.subscribe(PRESENCE_TOPIC);
          client.subscribe(CHAT_TOPIC);
          // Broadcast join message across all windows/devices
          broadcastPresence({ type: 'join', id: myTabId, userNum: myUserNum, ts: Date.now() }, true);
        },
        onFailure: (err) => {
          console.warn('Presence connection failed with ' + broker.host + ':', err);
          currentBrokerIndex = (currentBrokerIndex + 1) % mqttBrokers.length;
          setTimeout(connectMqtt, 4000);
        }
      });
    } catch (e) {
      console.warn('Error initializing MQTT client:', e);
      currentBrokerIndex = (currentBrokerIndex + 1) % mqttBrokers.length;
      setTimeout(connectMqtt, 4000);
    }
  }

  // Prune expired sessions & update count every 1 second
  setInterval(updateOnlineCounts, 1000);

  // Leave announcement on close
  function handleLeave() {
    if (chatServicesStarted) {
      broadcastPresence({ type: 'leave', id: myTabId }, true);
    }
  }
  window.addEventListener('beforeunload', handleLeave);
  window.addEventListener('pagehide', handleLeave);

  // Send message
  if (inputForm) {
    inputForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = messageInput.value.trim();
      if (!text) return;

      assignUserNumber();
      const userTag = getMyUserTag(); // "user001", "user002", etc.
      const userCode = formatUserNum(myUserNum); // "001", "002", etc.
      const palette = getUserPalette(myUserNum);

      const savedName = localStorage.getItem('cc_user_name');
      const authorName = savedName ? `${savedName} (${userTag})` : userTag;

      const msgId = 'msg_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
      const msgObj = {
        id: msgId,
        type: 'user',
        author: authorName,
        userNum: myUserNum,
        time: 'Just now',
        text: text,
        avatarBg: palette.bg,
        avatarText: palette.text,
        avatarLetter: userCode
      };

      savedMessages.push(msgObj);
      try {
        localStorage.setItem('cc_messages', JSON.stringify(savedMessages.slice(-50)));
      } catch (err) {
        console.warn('Error saving chat message to local storage:', err);
      }

      renderChatMessage(msgObj);
      broadcastChat({ type: 'user_msg', msg: msgObj, senderTabId: myTabId });
      messageInput.value = '';
    });
  }

  // Expose booking notification callback globally
  window.triggerBookingNotification = function (name, time, date) {
    if (!messagesContainer) return;
    const textContent = `<strong>${escapeHTML(name)}</strong> just booked a Strategy Call for ${date} at ${time}!`;
    const noticeId = 'notice_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);

    const msgObj = {
      id: noticeId,
      type: 'system',
      text: textContent
    };
    savedMessages.push(msgObj);
    try {
      localStorage.setItem('cc_messages', JSON.stringify(savedMessages.slice(-50)));
    } catch (err) {
      console.warn('Error saving booking notice to local storage:', err);
    }

    renderChatMessage(msgObj);
    broadcastChat({
      type: 'booking_notice',
      id: noticeId,
      name,
      time,
      date,
      textContent,
      senderTabId: myTabId
    });

    // Automatically slide open the community chat widget to show the notification
    if (chatWindow && !chatWindow.classList.contains('open')) {
      if (aiWindow) aiWindow.classList.remove('open');
      chatWindow.classList.add('open');
    }
  };

  // Expose real-time booking slot broadcast across peers/windows
  window.broadcastBookingCreated = function (dateKey, time, name) {
    broadcastChat({
      type: 'booking_slot_reserved',
      dateKey,
      time,
      name,
      senderTabId: myTabId
    });
  };

  // Active Visitor Geolocation marquee (loaded lazily on first chat open)
  const marqueeEl = chatWindow.querySelector('.cc-marquee');
  function loadGeoMarquee() {
    if (!marqueeEl) return;
    let resolvedCountry = 'PH'; // fallback default

    function updateMarquee(countryCode) {
      const countryNames = {
        'US': 'United States 🇺🇸',
        'PH': 'Philippines 🇵🇭',
        'IN': 'India 🇮🇳',
        'CA': 'Canada 🇨🇦',
        'GB': 'United Kingdom 🇬🇧',
        'UK': 'United Kingdom 🇬🇧',
        'AU': 'Australia 🇦🇺',
        'SG': 'Singapore 🇸🇬',
        'DE': 'Germany 🇩🇪',
        'FR': 'France 🇫🇷',
        'JP': 'Japan 🇯🇵',
        'NZ': 'New Zealand 🇳🇿',
        'AE': 'United Arab Emirates 🇦🇪'
      };
      const countryName = countryNames[countryCode.toUpperCase()] || countryCode;
      marqueeEl.textContent = `visitor online from ${countryName}`;
    }

    // Try API fetch first
    fetch('https://ipapi.co/json/')
      .then(res => res.json())
      .then(data => {
        if (data && data.country_code) {
          updateMarquee(data.country_code);
        } else {
          throw new Error('Invalid data');
        }
      })
      .catch(() => {
        // Fallback: Estimate from browser timezone metadata (extremely offline-resilient!)
        try {
          const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
          if (tz.includes('Manila') || tz.includes('Singapore') || tz.includes('Taipei') || tz.includes('Kuala_Lumpur')) {
            resolvedCountry = 'PH';
          } else if (tz.includes('New_York') || tz.includes('Chicago') || tz.includes('Denver') || tz.includes('Los_Angeles') || tz.includes('Phoenix')) {
            resolvedCountry = 'US';
          } else if (tz.includes('Calcutta') || tz.includes('Kolkata') || tz.includes('Delhi') || tz.includes('Mumbai')) {
            resolvedCountry = 'IN';
          } else if (tz.includes('Toronto') || tz.includes('Vancouver') || tz.includes('Winnipeg') || tz.includes('Edmonton')) {
            resolvedCountry = 'CA';
          } else if (tz.includes('London') || tz.includes('Dublin')) {
            resolvedCountry = 'GB';
          } else if (tz.includes('Sydney') || tz.includes('Melbourne') || tz.includes('Brisbane') || tz.includes('Adelaide') || tz.includes('Perth')) {
            resolvedCountry = 'AU';
          } else if (tz.includes('Paris') || tz.includes('Berlin') || tz.includes('Rome') || tz.includes('Madrid') || tz.includes('Amsterdam')) {
            resolvedCountry = 'DE';
          } else {
            resolvedCountry = 'US'; // global default
          }
        } catch (e) {
          resolvedCountry = 'US';
        }
        updateMarquee(resolvedCountry);
      });
  }

})();


/* =============================================
   17. EMAIL PROVIDER SELECTOR SYSTEM
   ============================================= */
(function initEmailSelector() {
  window.openEmailProviderSelector = function (to, subject = '', body = '') {
    let overlay = document.getElementById('emailSelectorOverlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'emailSelectorOverlay';
      overlay.className = 'email-selector-overlay';
      overlay.innerHTML = `
        <div class="email-selector-box">
          <button class="email-selector-close" id="emailSelectorClose">&times;</button>
          <h3>Send Email</h3>
          <p>Choose your preferred email client or provider to send this message:</p>
          <div class="email-provider-list">
            <a href="mailto:don@dflowautomation.com" class="provider-btn gmail" id="prov-gmail" target="_blank" rel="noopener noreferrer">
              <i class="fab fa-google"></i> Gmail (Webmail)
            </a>
            <a href="mailto:don@dflowautomation.com" class="provider-btn outlook" id="prov-outlook" target="_blank" rel="noopener noreferrer">
              <i class="fab fa-windows"></i> Outlook (Webmail)
            </a>
            <a href="mailto:don@dflowautomation.com" class="provider-btn yahoo" id="prov-yahoo" target="_blank" rel="noopener noreferrer">
              <i class="fab fa-yahoo"></i> Yahoo Mail (Webmail)
            </a>
            <a href="mailto:don@dflowautomation.com" class="provider-btn default" id="prov-default">
              <i class="fas fa-envelope"></i> Default Mail App
            </a>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);

      // Close handlers
      const closeBtn = overlay.querySelector('#emailSelectorClose');
      closeBtn.addEventListener('click', () => overlay.classList.remove('open'));
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) overlay.classList.remove('open');
      });
    }

    // Build specific URLs
    const encTo = encodeURIComponent(to);
    const encSub = encodeURIComponent(subject);
    const encBody = encodeURIComponent(body);

    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encTo}&su=${encSub}&body=${encBody}`;
    const outlookUrl = `https://outlook.live.com/default.aspx?rru=compose&to=${encTo}&subject=${encSub}&body=${encBody}`;
    const yahooUrl = `https://compose.mail.yahoo.com/?to=${encTo}&subj=${encSub}&body=${encBody}`;
    const defaultUrl = `mailto:${to}?subject=${encSub}&body=${encBody}`;

    overlay.querySelector('#prov-gmail').href = gmailUrl;
    overlay.querySelector('#prov-outlook').href = outlookUrl;
    overlay.querySelector('#prov-yahoo').href = yahooUrl;
    overlay.querySelector('#prov-default').href = defaultUrl;

    // Reset default link target just in case
    overlay.querySelector('#prov-default').onclick = (e) => {
      e.preventDefault();
      window.location.href = defaultUrl;
      overlay.classList.remove('open');
    };

    // Close when any provider is clicked (except default which uses inline handler)
    ['#prov-gmail', '#prov-outlook', '#prov-yahoo'].forEach(sel => {
      overlay.querySelector(sel).onclick = () => {
        setTimeout(() => overlay.classList.remove('open'), 100);
      };
    });

    overlay.classList.add('open');
  };

  // Intercept all mailto links on the page automatically
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="mailto:"]');
    if (a) {
      e.preventDefault();
      const href = a.getAttribute('href');
      const email = href.replace('mailto:', '').split('?')[0];

      // Parse subject and body if present
      const urlParams = new URLSearchParams(href.split('?')[1] || '');
      const subject = urlParams.get('subject') || '';
      const body = urlParams.get('body') || '';

      window.openEmailProviderSelector(email, subject, body);
    }
  });
})();


