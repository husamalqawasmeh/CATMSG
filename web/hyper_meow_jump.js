/**
 * HYPER MEOW JUMP — Geometry Dash-style Rhythm Platformer inside CatMsg
 * Features:
 *  - 60 FPS Canvas Engine (Cube + Ship portals, Spikes, Blocks, Jump Pads, Jump Orbs, Speed Portals, Secret Coins, Practice Mode Checkpoints)
 *  - Synthesized Web Audio chiptune soundtrack & SFX
 *  - 4 Handcrafted Main Levels
 *  - The Challenge (Secret Vault Gate + intense Challenge stage)
 *  - 3 Multi-Stage Gauntlets with Unlockable Chests & Trails/Skins
 *  - Gaming Cat Storyline: Fix Pixel's Gaming Console across 4 hardware repair missions for +100 🐟 Fish, Exclusive Badge & Flying Gamer Cat Skin
 *  - Fish (🐟) Economy: Earn Fish from levels, Gauntlets, The Challenge & Storyline to buy Cat Icons & Trails
 *  - Free Color Picker & Free Glowing Frame customization for your Cat Cube & Ship
 *  - Visual Grid Level Editor + Playtest + Cloud Publishing
 *  - Online Community Levels with Creator Rating Option (Stars, Difficulty, Featured/Epic, Likes, Creator Points)
 *  - Custom Level Lists (create, publish, like, track completion progress)
 */
(function () {
  'use strict';

  const TILE = 42;
  const GROUND_Y = 354; // Canvas logical height = 430, width = 860
  const BALL_CEILING_Y = 18; // Top of grid row 7 — ceiling rail for Rolling Cat (Ball) mode
  const CANVAS_W = 860;
  const CANVAS_H = 430;

  const THEMES = {
    cyber:    { name: 'Cyber Blue',    bgTop: '#0B1026', bgBot: '#152C5B', grid: 'rgba(92,225,230,0.12)', ground: '#0C1A3A', accent: '#5CE1E6', block: '#1B3B73', spike: '#FF6B9D' },
    neonpink: { name: 'Neon Pink',     bgTop: '#1A0B2E', bgBot: '#431259', grid: 'rgba(255,126,182,0.13)', ground: '#210935', accent: '#FF7EB6', block: '#5B1A7A', spike: '#FFD166' },
    emerald:  { name: 'Emerald Neon',  bgTop: '#071F17', bgBot: '#0E4430', grid: 'rgba(16,185,129,0.14)', ground: '#051A12', accent: '#10B981', block: '#0F5C3F', spike: '#FF6B6B' },
    sunset:   { name: 'Sunset Gold',   bgTop: '#24100B', bgBot: '#5A2512', grid: 'rgba(255,209,102,0.13)', ground: '#2A1008', accent: '#FFD166', block: '#7D3518', spike: '#5CE1E6' },
    crimson:  { name: 'Crimson Vault', bgTop: '#1F060D', bgBot: '#530B1E', grid: 'rgba(255,90,95,0.14)', ground: '#24050E', accent: '#FF5A5F', block: '#73132B', spike: '#FFD166' },
    cosmic:   { name: 'Cosmic Galaxy', bgTop: '#09071A', bgBot: '#24144D', grid: 'rgba(199,125,255,0.14)', ground: '#100A28', accent: '#C77DFF', block: '#381E72', spike: '#43D9AD' }
  };

  const CUBE_SKINS = [
    { id: 'classic_cat', name: 'Classic Cat',     emoji: '🐱', body: '#FF9F68', border: '#FFD166', trail: '#FFD166', priceFish: 0,   unlockText: 'Free Default' },
    { id: 'neon_tabby',  name: 'Neon Tabby',      emoji: '😺', body: '#FF7EB6', border: '#FFFFFF', trail: '#FF7EB6', priceFish: 20,  unlockText: '20 🐟 Fish' },
    { id: 'cool_cat',    name: 'Cool Shades Cat', emoji: '😎', imageUrl: '/skin_cool_cat.png', body: '#FFD166', border: '#FFFFFF', trail: '#FFD166', priceFish: 35,  unlockText: '35 🐟 Fish' },
    { id: 'meowbox_cat', name: 'Gamer Cat VIP',   emoji: '🎮', body: '#10B981', border: '#A7F3D0', trail: '#34D399', priceFish: 40,  unlockText: '40 🐟 Fish' },
    { id: 'cyber_cat',   name: 'Cyber Kitty',     emoji: '😸', body: '#5CE1E6', border: '#FFFFFF', trail: '#5CE1E6', priceFish: 45,  unlockText: '4 ⭐ Stars or 45 🐟' },
    { id: 'ninja_kitty', name: 'Ninja Kitty',     emoji: '🥷', body: '#3B3355', border: '#5CE1E6', trail: '#5CE1E6', priceFish: 50,  unlockText: '50 🐟 Fish' },
    { id: 'royal_loaf',  name: 'Royal Loaf',      emoji: '👑', body: '#F59E0B', border: '#FEF08A', trail: '#FFD166', priceFish: 75,  unlockText: '75 🐟 Fish' },
    { id: 'cyber_bot',   name: 'Cyber Meowbot',   emoji: '🤖', body: '#06B6D4', border: '#E0F2FE', trail: '#5CE1E6', priceFish: 100, unlockText: '100 🐟 Fish' },
    { id: 'dragon_cat',  name: 'Dragon Cat',      emoji: '🐉', body: '#EF4444', border: '#FFD166', trail: '#FF6B6B', priceFish: 150, unlockText: '150 🐟 Fish' },
    { id: 'flame_paw',   name: 'Flame Paw',       emoji: '🦁', body: '#FF6B6B', border: '#FFD166', trail: '#FF9F68', priceFish: 0,   unlockText: 'Fire Paw Gauntlet' },
    { id: 'frost_cat',   name: 'Frost Whisker',   emoji: '❄️', body: '#74C0FC', border: '#E7F5FF', trail: '#A5D8FF', priceFish: 0,   unlockText: 'Frost Whisker Gauntlet' },
    { id: 'cosmic_cat',  name: 'Galaxy Loaf',     emoji: '🌌', body: '#9D4EDD', border: '#5CE1E6', trail: '#C77DFF', priceFish: 0,   unlockText: 'Cosmic Cat Gauntlet' },
    { id: 'smiling_cat_cube',    name: 'Smiling Cat',         emoji: '😸', imageUrl: '/skin_smiling_cat.png', body: '#FFD166', border: '#FFFFFF', trail: '#FFD166', priceFish: 0, priceDiamonds: 0,  basementExclusive: true, unlockText: "Rtzcatmeow's Basement Reward" },
    { id: 'basement_shadow_cat', name: 'Basement Shadow Cat', emoji: '🐈‍⬛', body: '#1E1B2E', border: '#A855F7', trail: '#A855F7', priceFish: 0, priceDiamonds: 8,  basementShop: true, unlockText: '8 💎 (Basement Shop)' },
    { id: 'diamond_crown_cat',   name: 'Diamond Crown Cat',   emoji: '💎', body: '#38BDF8', border: '#E0F2FE', trail: '#7DD3FC', priceFish: 0, priceDiamonds: 15, basementShop: true, unlockText: '15 💎 (Basement Shop)' }
  ];

  const FLYING_SKINS = [
    {
      id: 'default_jet',
      name: 'Cat Jet Ship',
      icon: '🚀',
      priceFish: 0,
      unlockText: 'Free Default',
      desc: 'Classic geometric jet ship piloted by your equipped Cat Cube.'
    },
    {
      id: 'flying_gamer_cat',
      name: 'Flying Gamer Cat',
      icon: '🦸🎮',
      priceFish: 0,
      unlockText: 'Fix Pixel\'s Gaming Console Quest',
      desc: 'Emerald Gamer Cat soaring in a Superman pose wearing gaming headphones and holding a console controller!'
    }
  ];

  const BALL_SKINS = [
    {
      id: 'default_ball',
      name: 'Classic Rolling Cat',
      icon: '🔴',
      priceFish: 0,
      unlockText: 'Free Default',
      desc: 'Classic Geometry Dash-style spinning geared wheel matching your equipped Cat Cube.'
    },
    {
      id: 'orange_smiling_cat',
      name: 'Orange Smiling Rolling Cat',
      icon: '🍊😸',
      priceFish: 0,
      unlockText: 'Complete the Starter Cat Pack List',
      desc: 'Bright cheerful orange tabby rolling cat with cute triangle ears, rosy cheeks, whiskers, and a big happy smile!'
    }
  ];

  const TRAILS = [
    { id: 'classic_spark',   name: 'Classic Spark',       icon: '✨', priceFish: 0,   preview: 'linear-gradient(90deg,#FFD166,#FF9F68)', desc: 'Clean geometric glow matching your Cube color.' },
    { id: 'rainbow_ribbon',  name: 'Rainbow Ribbon',      icon: '🌈', priceFish: 25,  preview: 'linear-gradient(90deg,#FF5A5F,#FFD166,#43D9AD,#5CE1E6,#C77DFF)', desc: 'Vibrant cycling rainbow streak behind your cat!' },
    { id: 'plasma_fire',     name: 'Plasma Fire',         icon: '🔥', priceFish: 35,  preview: 'linear-gradient(90deg,#EF4444,#F97316,#FDE047)', desc: 'Blazing orange-gold ember trail!' },
    { id: 'hyper_lightning', name: 'Hyper Lightning',     icon: '⚡', priceFish: 45,  preview: 'linear-gradient(90deg,#06B6D4,#5CE1E6,#FFFFFF)', desc: 'Electric cyan-white high-voltage bolts!' },
    { id: 'sakura_petals',   name: 'Sakura Sparkles',     icon: '🌸', priceFish: 55,  preview: 'linear-gradient(90deg,#EC4899,#FF7EB6,#FBCFE8)', desc: 'Glowing pink diamond petals!' },
    { id: 'stardust_comet',  name: 'Stardust Comet',      icon: '🌌', priceFish: 80,  preview: 'linear-gradient(90deg,#7C3AED,#C77DFF,#5CE1E6)', desc: 'Deep galaxy purple & cyan comet tail!' },
    { id: 'golden_fish',     name: 'Golden Fish Stream',  icon: '🐟', priceFish: 100, preview: 'linear-gradient(90deg,#F59E0B,#FFD166,#FEF08A)', desc: 'Shimmering golden stream with sparkling 🐟 glints!' },
    { id: 'diamond_sparkle', name: 'Diamond Sparkle',     icon: '💎', priceFish: 0, priceDiamonds: 6,  basementShop: true, preview: 'linear-gradient(90deg,#0284C7,#38BDF8,#E0F2FE)', desc: 'Exclusive Basement trail of radiant icy-blue diamonds!' },
    { id: 'void_basement',   name: 'Void Basement Aura',  icon: '🕳️', priceFish: 0, priceDiamonds: 12, basementShop: true, preview: 'linear-gradient(90deg,#1E1B2E,#7C3AED,#EC4899)', desc: 'Mysterious dark-neon aura straight from Rtzcatmeow\'s Basement!' }
  ];

  const DAILY_QUEST_POOLS = {
    easy: [
      { id: 'dq_e_att2',   title: 'Warm-Up Paws',      desc: 'Play 2 attempts in any level.',               type: 'attempts', target: 2, rewardDiamonds: 1 },
      { id: 'dq_e_win1',   title: 'Quick Victory',     desc: 'Beat 1 level in Normal Mode.',                type: 'wins',     target: 1, rewardDiamonds: 1 },
      { id: 'dq_e_half1',  title: 'Halfway There',     desc: 'Reach 50%+ progress on any level.',           type: 'reach50',  target: 1, rewardDiamonds: 1 },
      { id: 'dq_e_coin1',  title: 'Shiny Paw Coin',    desc: 'Collect 1 Secret Coin in Normal Mode.',       type: 'coins',    target: 1, rewardDiamonds: 1 }
    ],
    normal: [
      { id: 'dq_n_win2',   title: 'Double Dash',       desc: 'Beat 2 levels in Normal Mode.',               type: 'wins',       target: 2, rewardDiamonds: 2 },
      { id: 'dq_n_onl1',   title: 'Online Explorer',   desc: 'Beat 1 Online Community Level.',              type: 'onlineWins', target: 1, rewardDiamonds: 2 },
      { id: 'dq_n_star4',  title: 'Star Collector',    desc: 'Earn 4 ⭐ Stars in Normal Mode.',             type: 'stars',      target: 4, rewardDiamonds: 2 },
      { id: 'dq_n_att6',   title: 'Persistent Kitty',  desc: 'Play 6 attempts across any levels.',          type: 'attempts',   target: 6, rewardDiamonds: 2 }
    ],
    hard: [
      { id: 'dq_h_hard1',  title: 'Fierce Jumper',     desc: 'Beat 1 Hard, Insane, or Extreme level.',      type: 'hardWins', target: 1, rewardDiamonds: 3 },
      { id: 'dq_h_win4',   title: 'Unstoppable Cat',   desc: 'Beat 4 levels in Normal Mode.',               type: 'wins',     target: 4, rewardDiamonds: 3 },
      { id: 'dq_h_star8',  title: 'Star Master',       desc: 'Earn 8 ⭐ Stars in Normal Mode.',             type: 'stars',    target: 8, rewardDiamonds: 3 },
      { id: 'dq_h_coin3',  title: 'Coin Hunter',       desc: 'Collect 3 Secret Coins in Normal Mode.',      type: 'coins',    target: 3, rewardDiamonds: 3 }
    ]
  };

  const FREE_COLOR_PRESETS = [
    { id: 'default', label: 'Icon Default', hex: '' },
    { id: 'orange',  label: 'Tangerine',    hex: '#FF9F68' },
    { id: 'cyan',    label: 'Cyber Cyan',   hex: '#5CE1E6' },
    { id: 'pink',    label: 'Hot Pink',     hex: '#FF7EB6' },
    { id: 'green',   label: 'Emerald',      hex: '#10B981' },
    { id: 'gold',    label: 'Gold',         hex: '#FFD166' },
    { id: 'purple',  label: 'Neon Purple',  hex: '#C77DFF' },
    { id: 'red',     label: 'Crimson',      hex: '#FF5A5F' },
    { id: 'mint',    label: 'Mint',         hex: '#43D9AD' },
    { id: 'blue',    label: 'Electric Blue',hex: '#3B82F6' },
    { id: 'white',   label: 'Pure White',   hex: '#F8FAFC' },
    { id: 'dark',    label: 'Obsidian',     hex: '#1E1B2E' }
  ];

  const GLOW_FRAME_PRESETS = [
    { id: 'match',   label: 'Match Cube', hex: 'match' },
    { id: 'rainbow', label: '🌈 Rainbow', hex: 'rainbow' },
    { id: 'gold',    label: 'Gold',       hex: '#FFD166' },
    { id: 'cyan',    label: 'Cyan',       hex: '#5CE1E6' },
    { id: 'pink',    label: 'Pink',       hex: '#FF7EB6' },
    { id: 'green',   label: 'Emerald',    hex: '#10B981' },
    { id: 'purple',  label: 'Purple',     hex: '#C77DFF' },
    { id: 'white',   label: 'White',      hex: '#FFFFFF' }
  ];

  const DIFFICULTIES = [
    { id: 'easy',    label: 'Easy',    emoji: '😺', color: '#5CE1E6', defaultStars: 2 },
    { id: 'normal',  label: 'Normal',  emoji: '😸', color: '#43D9AD', defaultStars: 4 },
    { id: 'hard',    label: 'Hard',    emoji: '😹', color: '#FFD166', defaultStars: 6 },
    { id: 'harder',  label: 'Harder',  emoji: '😼', color: '#FF9F68', defaultStars: 7 },
    { id: 'insane',  label: 'Insane',  emoji: '😾', color: '#FF7EB6', defaultStars: 9 },
    { id: 'extreme', label: 'Extreme', emoji: '🙀', color: '#FF5A5F', defaultStars: 10 }
  ];

  // Compact level builder helper: objects use grid coordinates (x = column >= 0, y = row above ground >= 0)
  // Types: 'block', 'spike', 'spike_down', 'pad', 'pad_high', 'orb', 'portal_ship', 'portal_cube', 'portal_fast', 'portal_slow', 'coin', 'finish'
  function buildObjects(specs) {
    const out = [];
    for (const s of specs) {
      if (s.row) {
        for (let x = s.x1; x <= s.x2; x++) {
          out.push({ type: s.row, x, y: s.y || 0 });
        }
      } else if (s.col) {
        for (let y = s.y1; y <= s.y2; y++) {
          out.push({ type: s.col, x: s.x, y });
        }
      } else {
        out.push({ type: s.t, x: s.x, y: s.y || 0 });
      }
    }
    return out;
  }

  // --- 4 HANDCRAFTED MAIN LEVELS ---
  const MAIN_LEVELS = [
    {
      id: 'main_stereo_meow',
      name: 'Stereo Meow',
      creator: 'CatMsg Official',
      difficulty: 'easy',
      stars: 2,
      theme: 'cyber',
      bpm: 128,
      baseSpeed: 295,
      rewardFish: 15,
      description: 'Bounce into the neon grid! Master clean jumps, yellow jump pads, and your first Ship flight.',
      objects: buildObjects([
        { t: 'spike', x: 11, y: 0 },
        { t: 'spike', x: 18, y: 0 },
        { t: 'block', x: 24, y: 0 }, { t: 'block', x: 25, y: 0 }, { t: 'coin', x: 25, y: 2 },
        { t: 'spike', x: 26, y: 0 },
        { t: 'pad', x: 32, y: 0 },
        { row: 'block', x1: 35, x2: 39, y: 2 },
        { t: 'spike', x: 37, y: 3 },
        { t: 'spike', x: 45, y: 0 }, { t: 'spike', x: 46, y: 0 },
        { t: 'block', x: 52, y: 0 }, { t: 'block', x: 54, y: 1 }, { t: 'block', x: 56, y: 2 }, { t: 'coin', x: 56, y: 4 },
        { t: 'portal_ship', x: 62, y: 1 },
        { row: 'block', x1: 68, x2: 72, y: 0 }, { row: 'block', x1: 68, x2: 72, y: 5 },
        { row: 'block', x1: 77, x2: 81, y: 1 }, { row: 'block', x1: 77, x2: 81, y: 6 },
        { t: 'coin', x: 79, y: 3 },
        { t: 'portal_cube', x: 86, y: 1 },
        { t: 'spike', x: 93, y: 0 },
        { t: 'pad', x: 99, y: 0 },
        { row: 'block', x1: 102, x2: 106, y: 2 },
        { t: 'finish', x: 112, y: 0 }
      ])
    },
    {
      id: 'main_back_on_paws',
      name: 'Back on Paws',
      creator: 'CatMsg Official',
      difficulty: 'normal',
      stars: 4,
      theme: 'neonpink',
      bpm: 136,
      baseSpeed: 315,
      rewardFish: 20,
      description: 'Jump Orbs and Pink High Pads! Tap mid-air inside glowing rings to chain stylish leaps.',
      objects: buildObjects([
        { t: 'spike', x: 10, y: 0 }, { t: 'spike', x: 11, y: 0 },
        { t: 'pad_high', x: 16, y: 0 },
        { row: 'block', x1: 20, x2: 24, y: 3 }, { t: 'coin', x: 22, y: 5 },
        { t: 'spike', x: 29, y: 0 }, { t: 'orb', x: 31, y: 2 }, { t: 'spike', x: 31, y: 0 }, { t: 'spike', x: 32, y: 0 },
        { row: 'block', x1: 35, x2: 39, y: 2 },
        { t: 'orb', x: 42, y: 3 },
        { row: 'block', x1: 45, x2: 49, y: 3 }, { t: 'spike', x: 47, y: 4 },
        { t: 'pad', x: 55, y: 0 }, { t: 'orb', x: 59, y: 3 }, { t: 'coin', x: 61, y: 5 },
        { row: 'block', x1: 63, x2: 67, y: 2 },
        { t: 'portal_ship', x: 72, y: 2 },
        { col: 'block', x: 78, y1: 0, y2: 1 }, { col: 'block', x: 78, y1: 5, y2: 6 },
        { col: 'block', x: 84, y1: 0, y2: 2 }, { col: 'block', x: 84, y1: 6, y2: 6 },
        { t: 'coin', x: 89, y: 4 },
        { col: 'block', x: 92, y1: 0, y2: 1 }, { col: 'block', x: 92, y1: 5, y2: 6 },
        { t: 'portal_cube', x: 97, y: 1 },
        { t: 'spike', x: 104, y: 0 }, { t: 'orb', x: 107, y: 2 }, { t: 'spike', x: 107, y: 0 }, { t: 'spike', x: 108, y: 0 },
        { t: 'finish', x: 116, y: 0 }
      ])
    },
    {
      id: 'main_purrgeist',
      name: 'Purrgeist',
      creator: 'CatMsg Official',
      difficulty: 'hard',
      stars: 6,
      theme: 'emerald',
      bpm: 146,
      baseSpeed: 335,
      rewardFish: 25,
      description: 'Speed Portals engaged! Navigate orb staircases and tight emerald ship corridors.',
      objects: buildObjects([
        { t: 'spike', x: 10, y: 0 },
        { t: 'block', x: 15, y: 0 }, { t: 'spike', x: 16, y: 0 }, { t: 'block', x: 17, y: 1 }, { t: 'coin', x: 17, y: 3 },
        { t: 'orb', x: 21, y: 2 }, { t: 'spike', x: 21, y: 0 }, { t: 'spike', x: 22, y: 0 },
        { row: 'block', x1: 25, x2: 28, y: 2 },
        { t: 'portal_fast', x: 31, y: 2 },
        { t: 'spike', x: 37, y: 0 }, { t: 'spike', x: 38, y: 0 },
        { t: 'pad_high', x: 44, y: 0 },
        { row: 'block', x1: 49, x2: 53, y: 3 }, { t: 'spike', x: 51, y: 4 },
        { t: 'orb', x: 57, y: 3 }, { t: 'orb', x: 61, y: 4 }, { t: 'coin', x: 63, y: 5 },
        { row: 'block', x1: 65, x2: 69, y: 3 },
        { t: 'portal_ship', x: 74, y: 2 },
        { row: 'block', x1: 80, x2: 83, y: 0 }, { t: 'spike', x: 81, y: 1 }, { row: 'block', x1: 80, x2: 83, y: 5 },
        { row: 'block', x1: 88, x2: 91, y: 1 }, { row: 'block', x1: 88, x2: 91, y: 6 },
        { t: 'coin', x: 96, y: 3 },
        { t: 'portal_cube', x: 100, y: 2 },
        { t: 'portal_slow', x: 103, y: 1 },
        { t: 'spike', x: 109, y: 0 }, { t: 'spike', x: 110, y: 0 },
        { t: 'pad', x: 115, y: 0 },
        { t: 'finish', x: 122, y: 0 }
      ])
    },
    {
      id: 'main_cataclysm_dash',
      name: 'Cataclysm Dash',
      creator: 'CatMsg Official',
      difficulty: 'insane',
      stars: 9,
      theme: 'sunset',
      bpm: 160,
      baseSpeed: 355,
      rewardFish: 35,
      description: 'High-octane rhythm gauntlet! Fast portals, double orb chains, and precision ship weaves.',
      objects: buildObjects([
        { t: 'spike', x: 10, y: 0 }, { t: 'spike', x: 11, y: 0 },
        { t: 'block', x: 16, y: 0 }, { t: 'orb', x: 19, y: 2 }, { t: 'spike', x: 19, y: 0 }, { t: 'spike', x: 20, y: 0 },
        { row: 'block', x1: 23, x2: 26, y: 2 }, { t: 'spike', x: 25, y: 3 },
        { t: 'portal_fast', x: 29, y: 1 },
        { t: 'pad_high', x: 34, y: 0 }, { t: 'coin', x: 38, y: 5 },
        { row: 'block', x1: 40, x2: 43, y: 3 },
        { t: 'orb', x: 47, y: 3 }, { t: 'orb', x: 52, y: 2 },
        { t: 'spike', x: 47, y: 0 }, { t: 'spike', x: 48, y: 0 }, { t: 'spike', x: 52, y: 0 }, { t: 'spike', x: 53, y: 0 },
        { row: 'block', x1: 56, x2: 60, y: 1 },
        { t: 'portal_ship', x: 64, y: 2 },
        { col: 'block', x: 71, y1: 0, y2: 1 }, { col: 'block', x: 71, y1: 5, y2: 6 },
        { col: 'block', x: 78, y1: 0, y2: 2 }, { col: 'block', x: 78, y1: 6, y2: 6 },
        { t: 'coin', x: 84, y: 4 },
        { col: 'block', x: 87, y1: 0, y2: 1 }, { t: 'spike', x: 87, y: 2 }, { col: 'block', x: 87, y1: 6, y2: 6 },
        { t: 'portal_cube', x: 94, y: 2 },
        { t: 'pad', x: 100, y: 0 }, { t: 'orb', x: 105, y: 3 },
        { row: 'block', x1: 109, x2: 113, y: 2 }, { t: 'coin', x: 111, y: 4 },
        { t: 'spike', x: 119, y: 0 }, { t: 'spike', x: 120, y: 0 },
        { t: 'finish', x: 128, y: 0 }
      ])
    },
    {
      id: 'main_gravity_yarn_roll',
      name: 'Gravity Yarn Roll',
      creator: 'CatMsg Official',
      difficulty: 'hard',
      stars: 5,
      theme: 'crimson',
      bpm: 146,
      baseSpeed: 320,
      rewardFish: 25,
      description: 'Master the Rolling Cat (Ball) gamemode! Tap on the floor or ceiling to flip gravity, dodge upside-down spikes, and roll across mid-air beams!',
      objects: buildObjects([
        { t: 'spike', x: 10, y: 0 },
        { t: 'pad', x: 15, y: 0 },
        { t: 'portal_ball', x: 19, y: 1 },
        { t: 'spike', x: 26, y: 0 }, { t: 'spike', x: 27, y: 0 },
        { t: 'spike_down', x: 35, y: 7 }, { t: 'spike_down', x: 36, y: 7 },
        { row: 'block', x1: 43, x2: 48, y: 3 }, { t: 'spike', x: 45, y: 0 }, { t: 'spike', x: 46, y: 0 }, { t: 'coin', x: 46, y: 5 },
        { t: 'spike_down', x: 55, y: 7 }, { t: 'spike_down', x: 56, y: 7 },
        { t: 'spike', x: 63, y: 0 }, { t: 'spike', x: 64, y: 0 },
        { row: 'block', x1: 69, x2: 73, y: 5 },
        { t: 'portal_ship', x: 77, y: 2 },
        { row: 'block', x1: 83, x2: 86, y: 0 }, { row: 'block', x1: 83, x2: 86, y: 5 }, { t: 'coin', x: 85, y: 3 },
        { t: 'portal_ball', x: 91, y: 2 },
        { t: 'spike', x: 97, y: 0 }, { t: 'spike', x: 98, y: 0 },
        { t: 'spike_down', x: 105, y: 7 }, { t: 'spike_down', x: 106, y: 7 },
        { t: 'orb', x: 112, y: 2 }, { t: 'spike', x: 112, y: 0 }, { t: 'spike', x: 113, y: 0 }, { t: 'coin', x: 115, y: 5 },
        { t: 'portal_cube', x: 119, y: 1 },
        { t: 'finish', x: 127, y: 0 }
      ])
    }
  ];

  // --- THE CHALLENGE LEVEL (Vault Keeper homage) ---
  const THE_CHALLENGE_LEVEL = {
    id: 'special_the_challenge',
    name: 'THE CHALLENGE',
    creator: 'Vault Keeper Cat',
    difficulty: 'extreme',
    stars: 10,
    theme: 'crimson',
    bpm: 154,
    baseSpeed: 320,
    rewardFish: 30,
    description: 'The Vault Keeper\'s ultimate test! Fast-paced, fun, and packed with Cube ↔ Ship swaps.',
    objects: buildObjects([
      { t: 'spike', x: 12, y: 0 },
      { t: 'orb', x: 18, y: 2 }, { t: 'spike', x: 18, y: 0 },
      { row: 'block', x1: 22, x2: 26, y: 2 },
      { t: 'pad_high', x: 30, y: 0 },
      { t: 'orb', x: 35, y: 4 }, { t: 'coin', x: 37, y: 5 },
      { row: 'block', x1: 39, x2: 43, y: 3 },
      { t: 'portal_ship', x: 47, y: 2 },
      { col: 'block', x: 53, y1: 0, y2: 1 }, { col: 'block', x: 53, y1: 6, y2: 6 },
      { col: 'block', x: 60, y1: 0, y2: 1 }, { col: 'block', x: 60, y1: 6, y2: 6 },
      { t: 'coin', x: 64, y: 4 },
      { t: 'portal_cube', x: 68, y: 2 },
      { t: 'spike', x: 74, y: 0 },
      { t: 'orb', x: 79, y: 2 }, { t: 'spike', x: 79, y: 0 },
      { t: 'finish', x: 87, y: 0 }
    ])
  };

  // --- 3 MULTI-STAGE GAUNTLETS ---
  const GAUNTLETS = [
    {
      id: 'gauntlet_fire',
      name: 'Fire Paw Gauntlet',
      icon: '🔥',
      color: '#FF6B6B',
      rewardFish: 25,
      rewardSkin: 'flame_paw',
      rewardLabel: '+25 🐟 Fish + 🔥 Flame Paw Icon',
      levels: [
        {
          id: 'g_fire_1', name: 'Ember Hop', creator: 'Gauntlet Master', difficulty: 'easy', stars: 2, theme: 'sunset', bpm: 130, baseSpeed: 300,
          objects: buildObjects([
            { t: 'spike', x: 10, y: 0 }, { t: 'pad', x: 16, y: 0 }, { row: 'block', x1: 19, x2: 23, y: 2 },
            { t: 'spike', x: 28, y: 0 }, { t: 'spike', x: 29, y: 0 }, { t: 'block', x: 34, y: 0 }, { t: 'block', x: 36, y: 1 },
            { t: 'coin', x: 36, y: 3 }, { t: 'spike', x: 42, y: 0 }, { t: 'finish', x: 50, y: 0 }
          ])
        },
        {
          id: 'g_fire_2', name: 'Magma Paws', creator: 'Gauntlet Master', difficulty: 'normal', stars: 4, theme: 'sunset', bpm: 138, baseSpeed: 315,
          objects: buildObjects([
            { t: 'spike', x: 10, y: 0 }, { t: 'orb', x: 14, y: 2 }, { t: 'spike', x: 14, y: 0 }, { t: 'spike', x: 15, y: 0 },
            { row: 'block', x1: 18, x2: 22, y: 2 }, { t: 'pad_high', x: 26, y: 0 },
            { row: 'block', x1: 30, x2: 34, y: 3 }, { t: 'spike', x: 32, y: 4 },
            { t: 'coin', x: 39, y: 3 }, { t: 'spike', x: 41, y: 0 }, { t: 'spike', x: 42, y: 0 }, { t: 'finish', x: 52, y: 0 }
          ])
        },
        {
          id: 'g_fire_3', name: 'Solar Loaf', creator: 'Gauntlet Master', difficulty: 'hard', stars: 5, theme: 'crimson', bpm: 145, baseSpeed: 325,
          objects: buildObjects([
            { t: 'spike', x: 10, y: 0 }, { t: 'spike', x: 11, y: 0 },
            { t: 'portal_ship', x: 16, y: 1 },
            { col: 'block', x: 23, y1: 0, y2: 1 }, { col: 'block', x: 23, y1: 5, y2: 6 },
            { col: 'block', x: 30, y1: 0, y2: 2 }, { col: 'block', x: 30, y1: 6, y2: 6 }, { t: 'coin', x: 35, y: 3 },
            { t: 'portal_cube', x: 38, y: 1 },
            { t: 'orb', x: 44, y: 2 }, { t: 'spike', x: 44, y: 0 }, { t: 'spike', x: 45, y: 0 },
            { t: 'finish', x: 54, y: 0 }
          ])
        }
      ]
    },
    {
      id: 'gauntlet_frost',
      name: 'Frost Whisker Gauntlet',
      icon: '❄️',
      color: '#5CE1E6',
      rewardFish: 35,
      rewardSkin: 'frost_cat',
      rewardLabel: '+35 🐟 Fish + ❄️ Frost Whisker Icon',
      levels: [
        {
          id: 'g_frost_1', name: 'Ice Cube Slide', creator: 'Gauntlet Master', difficulty: 'normal', stars: 3, theme: 'cyber', bpm: 132, baseSpeed: 310,
          objects: buildObjects([
            { t: 'block', x: 10, y: 0 }, { t: 'block', x: 12, y: 1 }, { t: 'block', x: 14, y: 2 }, { t: 'coin', x: 14, y: 4 },
            { t: 'spike', x: 20, y: 0 }, { t: 'pad', x: 25, y: 0 }, { row: 'block', x1: 28, x2: 33, y: 2 }, { t: 'spike', x: 31, y: 3 },
            { t: 'orb', x: 38, y: 2 }, { t: 'spike', x: 38, y: 0 }, { t: 'finish', x: 48, y: 0 }
          ])
        },
        {
          id: 'g_frost_2', name: 'Glacier Flight', creator: 'Gauntlet Master', difficulty: 'hard', stars: 5, theme: 'cyber', bpm: 142, baseSpeed: 325,
          objects: buildObjects([
            { t: 'portal_ship', x: 9, y: 1 },
            { row: 'block', x1: 16, x2: 19, y: 0 }, { row: 'block', x1: 16, x2: 19, y: 5 },
            { row: 'block', x1: 24, x2: 27, y: 1 }, { row: 'block', x1: 24, x2: 27, y: 6 },
            { t: 'coin', x: 31, y: 4 },
            { row: 'block', x1: 34, x2: 37, y: 0 }, { row: 'block', x1: 34, x2: 37, y: 4 },
            { t: 'portal_cube', x: 43, y: 2 }, { t: 'spike', x: 49, y: 0 }, { t: 'finish', x: 56, y: 0 }
          ])
        },
        {
          id: 'g_frost_3', name: 'Blizzard Dash', creator: 'Gauntlet Master', difficulty: 'harder', stars: 7, theme: 'cyber', bpm: 152, baseSpeed: 340,
          objects: buildObjects([
            { t: 'portal_fast', x: 8, y: 0 },
            { t: 'spike', x: 14, y: 0 }, { t: 'spike', x: 15, y: 0 },
            { t: 'pad_high', x: 21, y: 0 }, { t: 'orb', x: 26, y: 4 },
            { row: 'block', x1: 30, x2: 34, y: 3 }, { t: 'coin', x: 32, y: 5 },
            { t: 'orb', x: 38, y: 2 }, { t: 'spike', x: 38, y: 0 }, { t: 'spike', x: 39, y: 0 },
            { t: 'pad', x: 45, y: 0 }, { t: 'finish', x: 55, y: 0 }
          ])
        }
      ]
    },
    {
      id: 'gauntlet_cosmic',
      name: 'Cosmic Cat Gauntlet',
      icon: '🌌',
      color: '#C77DFF',
      rewardFish: 50,
      rewardSkin: 'cosmic_cat',
      rewardLabel: '+50 🐟 Fish + 🌌 Galaxy Loaf Icon',
      levels: [
        {
          id: 'g_cos_1', name: 'Starlight Jump', creator: 'Gauntlet Master', difficulty: 'hard', stars: 6, theme: 'cosmic', bpm: 145, baseSpeed: 330,
          objects: buildObjects([
            { t: 'spike', x: 10, y: 0 }, { t: 'orb', x: 14, y: 2 }, { t: 'orb', x: 18, y: 3 },
            { row: 'block', x1: 22, x2: 26, y: 3 }, { t: 'spike', x: 24, y: 4 },
            { t: 'pad_high', x: 31, y: 0 }, { t: 'coin', x: 36, y: 5 },
            { row: 'block', x1: 38, x2: 42, y: 2 }, { t: 'finish', x: 52, y: 0 }
          ])
        },
        {
          id: 'g_cos_2', name: 'Nebula Ship', creator: 'Gauntlet Master', difficulty: 'insane', stars: 8, theme: 'cosmic', bpm: 154, baseSpeed: 340,
          objects: buildObjects([
            { t: 'portal_ship', x: 8, y: 1 }, { t: 'portal_fast', x: 13, y: 2 },
            { col: 'block', x: 20, y1: 0, y2: 1 }, { col: 'block', x: 20, y1: 5, y2: 6 },
            { col: 'block', x: 27, y1: 0, y2: 2 }, { col: 'block', x: 27, y1: 6, y2: 6 },
            { t: 'coin', x: 33, y: 4 },
            { col: 'block', x: 36, y1: 0, y2: 1 }, { col: 'block', x: 36, y1: 5, y2: 6 },
            { t: 'portal_cube', x: 44, y: 2 }, { t: 'spike', x: 50, y: 0 }, { t: 'spike', x: 51, y: 0 }, { t: 'finish', x: 59, y: 0 }
          ])
        },
        {
          id: 'g_cos_3', name: 'Supernova Meow', creator: 'Gauntlet Master', difficulty: 'extreme', stars: 10, theme: 'neonpink', bpm: 164, baseSpeed: 355,
          objects: buildObjects([
            { t: 'portal_fast', x: 8, y: 0 },
            { t: 'spike', x: 14, y: 0 }, { t: 'spike', x: 15, y: 0 },
            { t: 'orb', x: 19, y: 2 }, { t: 'spike', x: 19, y: 0 }, { t: 'spike', x: 20, y: 0 },
            { row: 'block', x1: 23, x2: 26, y: 2 }, { t: 'orb', x: 30, y: 3 },
            { t: 'portal_ship', x: 35, y: 2 },
            { col: 'block', x: 42, y1: 0, y2: 1 }, { col: 'block', x: 42, y1: 5, y2: 6 },
            { t: 'coin', x: 47, y: 3 },
            { t: 'portal_cube', x: 51, y: 2 },
            { t: 'pad_high', x: 57, y: 0 }, { t: 'finish', x: 66, y: 0 }
          ])
        }
      ]
    }
  ];

  // --- GAMING CAT STORYLINE: FIX PIXEL'S GAMING CONSOLE ---
  const STORY_CHAPTERS = [
    {
      id: 'story_ch1',
      partName: 'Power Brick',
      partIcon: '🔌',
      title: 'Ch. 1: Short Circuit',
      dialogue: '"Mrow!! My Gaming Console just flashed a glitch error light right before my ranked match! First, grab my spare Power Brick from the Electric Grid!"',
      afterDialogue: '"Yes!! Power is back! Now the console is overheating—we need the Turbo Cooling Fan next!"',
      level: {
        id: 'story_lv_1', name: 'Repair 1: Power Brick', creator: 'Pixel the Gaming Cat', difficulty: 'easy', stars: 2, theme: 'emerald', bpm: 132, baseSpeed: 300,
        objects: buildObjects([
          { t: 'spike', x: 10, y: 0 },
          { t: 'block', x: 16, y: 0 }, { t: 'block', x: 17, y: 0 }, { t: 'coin', x: 17, y: 2 },
          { t: 'pad', x: 23, y: 0 }, { row: 'block', x1: 26, x2: 30, y: 2 },
          { t: 'spike', x: 35, y: 0 }, { t: 'spike', x: 36, y: 0 },
          { t: 'orb', x: 41, y: 2 }, { t: 'spike', x: 41, y: 0 },
          { t: 'finish', x: 50, y: 0 }
        ])
      }
    },
    {
      id: 'story_ch2',
      partName: 'Turbo Cooling Fan',
      partIcon: '❄️',
      title: 'Ch. 2: Overheat Vents',
      dialogue: '"Phew, the Gaming Console turns on, but it\'s hotter than a sunny windowsill! Fly through the air vents to recover my Turbo Cooling Fan!"',
      afterDialogue: '"Brrr-purrfect! Temperatures are ice cool! Now we just need my Golden PurrDrive SSD with all my save files!"',
      level: {
        id: 'story_lv_2', name: 'Repair 2: Cooling Vents', creator: 'Pixel the Gaming Cat', difficulty: 'normal', stars: 3, theme: 'cyber', bpm: 138, baseSpeed: 310,
        objects: buildObjects([
          { t: 'spike', x: 9, y: 0 },
          { t: 'portal_ship', x: 14, y: 1 },
          { row: 'block', x1: 20, x2: 24, y: 0 }, { row: 'block', x1: 20, x2: 24, y: 5 },
          { t: 'coin', x: 28, y: 3 },
          { row: 'block', x1: 31, x2: 35, y: 1 }, { row: 'block', x1: 31, x2: 35, y: 6 },
          { t: 'portal_cube', x: 41, y: 1 },
          { t: 'pad', x: 46, y: 0 }, { row: 'block', x1: 49, x2: 53, y: 2 },
          { t: 'finish', x: 60, y: 0 }
        ])
      }
    },
    {
      id: 'story_ch3',
      partName: 'Golden PurrDrive SSD',
      partIcon: '💾',
      title: 'Ch. 3: Glitch Highway',
      dialogue: '"My 999-hour Cat Souls save file is on that Golden PurrDrive SSD! Hit the Speed Portal and leap across Glitch Highway!"',
      afterDialogue: '"MY SAVE FILES ARE SAFE!! One last step: boot up the Console OS Firmware so the glowing emerald power light turns back on!"',
      level: {
        id: 'story_lv_3', name: 'Repair 3: Glitch Highway', creator: 'Pixel the Gaming Cat', difficulty: 'hard', stars: 5, theme: 'neonpink', bpm: 148, baseSpeed: 330,
        objects: buildObjects([
          { t: 'portal_fast', x: 8, y: 0 },
          { t: 'spike', x: 14, y: 0 }, { t: 'spike', x: 15, y: 0 },
          { t: 'pad_high', x: 20, y: 0 },
          { row: 'block', x1: 24, x2: 28, y: 3 }, { t: 'spike', x: 26, y: 4 },
          { t: 'orb', x: 32, y: 3 }, { t: 'orb', x: 37, y: 3 }, { t: 'coin', x: 39, y: 5 },
          { row: 'block', x1: 42, x2: 46, y: 2 },
          { t: 'spike', x: 52, y: 0 }, { t: 'spike', x: 53, y: 0 },
          { t: 'finish', x: 62, y: 0 }
        ])
      }
    },
    {
      id: 'story_ch4',
      partName: 'Console OS Chip',
      partIcon: '🎮',
      title: 'Ch. 4: Final Reboot!',
      dialogue: '"This is it! Flash the Console OS Chip in one final Cube + Ship dash and claim your legendary Gaming Cat reward!"',
      afterDialogue: '"WOOHOO!! 🟢 CONSOLE IS FIXED!! Green light shining bright! Claim your +100 🐟 Fish, 🎮 Console Mechanic Badge, and the exclusive 🦸🎮 Flying Gamer Cat skin!"',
      level: {
        id: 'story_lv_4', name: 'Repair 4: Console Reboot', creator: 'Pixel the Gaming Cat', difficulty: 'harder', stars: 7, theme: 'emerald', bpm: 156, baseSpeed: 340,
        objects: buildObjects([
          { t: 'spike', x: 10, y: 0 }, { t: 'orb', x: 14, y: 2 }, { t: 'spike', x: 14, y: 0 }, { t: 'spike', x: 15, y: 0 },
          { row: 'block', x1: 18, x2: 22, y: 2 },
          { t: 'portal_fast', x: 25, y: 2 },
          { t: 'portal_ship', x: 29, y: 2 },
          { col: 'block', x: 36, y1: 0, y2: 1 }, { col: 'block', x: 36, y1: 5, y2: 6 },
          { col: 'block', x: 43, y1: 0, y2: 2 }, { col: 'block', x: 43, y1: 6, y2: 6 },
          { t: 'coin', x: 48, y: 4 },
          { t: 'portal_cube', x: 52, y: 2 },
          { t: 'pad_high', x: 58, y: 0 },
          { row: 'block', x1: 62, x2: 66, y: 3 },
          { t: 'finish', x: 74, y: 0 }
        ])
      }
    }
  ];

  // Built-in starter community levels (merged with cloud levels)
  const SEED_COMMUNITY_LEVELS = [
    {
      id: 'comm_neon_whiskers',
      name: 'Neon Whiskers',
      creator: 'abood',
      difficulty: 'normal',
      stars: 4,
      rated: true,
      featured: true,
      ratingBadge: 'epic',
      likes: 14,
      plays: 42,
      theme: 'cyber',
      bpm: 136,
      baseSpeed: 315,
      description: 'Official featured community showcase with crisp orb bounces!',
      createdAt: 1795000000000,
      objects: buildObjects([
        { t: 'spike', x: 10, y: 0 }, { t: 'pad', x: 15, y: 0 }, { row: 'block', x1: 18, x2: 22, y: 2 },
        { t: 'orb', x: 26, y: 3 }, { row: 'block', x1: 29, x2: 33, y: 3 }, { t: 'coin', x: 31, y: 5 },
        { t: 'spike', x: 39, y: 0 }, { t: 'spike', x: 40, y: 0 }, { t: 'finish', x: 48, y: 0 }
      ])
    },
    {
      id: 'comm_laser_dot',
      name: 'Laser Dot Express',
      creator: 'meow_ai',
      difficulty: 'hard',
      stars: 6,
      rated: true,
      featured: true,
      ratingBadge: 'featured',
      likes: 9,
      plays: 29,
      theme: 'neonpink',
      bpm: 148,
      baseSpeed: 330,
      description: 'Chase the glowing laser dot through speed portals and ship tunnels!',
      createdAt: 1795100000000,
      objects: buildObjects([
        { t: 'portal_fast', x: 8, y: 0 }, { t: 'spike', x: 14, y: 0 }, { t: 'portal_ship', x: 19, y: 1 },
        { col: 'block', x: 26, y1: 0, y2: 1 }, { col: 'block', x: 26, y1: 5, y2: 6 },
        { col: 'block', x: 33, y1: 0, y2: 2 }, { col: 'block', x: 33, y1: 6, y2: 6 },
        { t: 'portal_cube', x: 40, y: 2 }, { t: 'orb', x: 46, y: 2 }, { t: 'spike', x: 46, y: 0 }, { t: 'finish', x: 54, y: 0 }
      ])
    }
  ];

  // Built-in starter Lists (merged with cloud lists)
  const SEED_LISTS = [
    {
      id: 'list_starter_pack',
      name: 'Starter Cat Pack',
      creator: 'abood',
      difficulty: 'normal',
      likes: 12,
      description: 'Best beginner-friendly levels to learn jumping, pads, orbs, and Ship flight!',
      levelIds: ['main_stereo_meow', 'main_back_on_paws', 'comm_neon_whiskers']
    },
    {
      id: 'list_pro_training',
      name: 'Meow Extreme Training',
      creator: 'CatMsg Official',
      difficulty: 'extreme',
      likes: 8,
      description: 'High-speed gauntlets and intense Ship transitions for extreme cat jumpers!',
      levelIds: ['main_purrgeist', 'main_cataclysm_dash', 'comm_laser_dot']
    }
  ];

  // --- WEB AUDIO SYNTHESIZER ---
  const SFX = {
    ctx: null,
    muted: false,
    beatTimer: null,
    step: 0,
    ensureCtx() {
      if (this.muted) return null;
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (AC) this.ctx = new AC();
        }
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      } catch (e) {}
      return this.ctx;
    },
    tone(freq, dur, type = 'square', vol = 0.06, slideTo = null) {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
        gain.gain.setValueAtTime(vol, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + dur);
      } catch (e) {}
    },
    jump()    { this.tone(330, 0.09, 'square', 0.055, 620); },
    pad()     { this.tone(420, 0.14, 'triangle', 0.08, 980); },
    orb()     { this.tone(540, 0.11, 'sine', 0.075, 1080); },
    portal()  { this.tone(280, 0.16, 'sawtooth', 0.05, 840); },
    coin()    { this.tone(880, 0.09, 'triangle', 0.07, 1320); setTimeout(() => this.tone(1320, 0.13, 'triangle', 0.06), 70); },
    crash()   { this.tone(160, 0.22, 'sawtooth', 0.09, 42); },
    victory() {
      [523, 659, 784, 1046].forEach((n, idx) => setTimeout(() => this.tone(n, 0.18, 'triangle', 0.08), idx * 90));
    },
    startBeat(bpm) {
      this.stopBeat();
      if (this.muted) return;
      const ms = Math.max(90, Math.round((60000 / (bpm || 135)) / 2));
      const bassNotes = [110, 110, 146.8, 130.8, 110, 110, 164.8, 146.8];
      const leadNotes = [440, 523.2, 659.2, 587.3, 440, 659.2, 784, 659.2];
      this.step = 0;
      this.beatTimer = setInterval(() => {
        if (this.muted) return;
        const i = this.step % 8;
        this.tone(bassNotes[i], 0.09, 'triangle', 0.032);
        if (this.step % 2 === 0) {
          this.tone(leadNotes[(this.step >> 1) % 8], 0.08, 'square', 0.018);
        }
        this.step++;
      }, ms);
    },
    stopBeat() {
      if (this.beatTimer) {
        clearInterval(this.beatTimer);
        this.beatTimer = null;
      }
    }
  };

  // --- INTERNAL MODULE STATE ---
  const hmj = {
    rootEl: null,
    tab: 'main', // 'main' | 'story' | 'gauntlets' | 'challenge' | 'online' | 'lists' | 'editor' | 'skins' | 'play'
    returnTab: 'main',
    activeLevel: null,
    activeContext: null, // { type: 'main'|'story'|'gauntlet'|'challenge'|'online'|'editor', storyIdx?, gauntletId?, gauntletStageIdx? }
    communityLevels: [...SEED_COMMUNITY_LEVELS],
    communityLists: [...SEED_LISTS],
    onlineFilter: 'all', // 'all' | 'rated' | 'recent' | 'liked' | 'mine'
    ratingTargetId: null,
    selectedListId: null,
    showCreateListForm: false,
    vaultInput: '',
    leaderboard: {
      sortBy: 'stars', // 'stars' | 'diamonds' | 'fish' | 'creatorPoints'
      loading: false,
      players: []
    },
    // Owner-only Anti-Cheat Admin Panel state
    admin: {
      targetUser: 'abood',
      starAmount: '5',
      reason: 'Cheating / Exploiting',
      players: [],
      loading: false,
      log: []
    },
    // Editor state
    editor: {
      editingLevelId: null,
      name: 'My Neon Level',
      description: 'Jump, fly, and survive!',
      theme: 'cyber',
      difficulty: 'normal',
      bpm: 138,
      baseSpeed: 315,
      tool: 'block', // 'block' | 'spike' | 'spike_down' | 'pad' | 'pad_high' | 'orb' | 'portal_ship' | 'portal_cube' | 'portal_fast' | 'portal_slow' | 'coin' | 'finish' | 'erase'
      scrollX: 0,
      objects: buildObjects([
        { t: 'spike', x: 10, y: 0 },
        { t: 'block', x: 16, y: 0 },
        { t: 'pad', x: 22, y: 0 },
        { row: 'block', x1: 25, x2: 29, y: 2 },
        { t: 'finish', x: 38, y: 0 }
      ]),
      undoStack: [],
      verified: false
    },
    // Play engine state
    play: {
      rafId: null,
      running: false,
      paused: false,
      practiceMode: false,
      holding: false,
      justPressed: false,
      ballFlipBufferTimer: 0,
      attempts: 1,
      progressPct: 0,
      won: false,
      deadTimer: 0,
      lastTs: 0,
      player: null,
      checkpoints: [],
      particles: [],
      trail: [],
      collectedCoins: new Set(),
      usedOrbs: new Set(),
      finishX: 2000
    }
  };

  // --- HOST APP BRIDGE HELPERS ---
  function getProgress() {
    const cu = window.state && window.state.currentUser;
    if (!cu) {
      return {
        completedLevels: {},
        bestPercent: {},
        secretCoins: {},
        claimedGauntlets: [],
        storyCompletedChapters: [],
        storyRewardClaimed: false,
        challengeUnlocked: false,
        challengeCompleted: false,
        unlockedSkins: ['classic_cat'],
        selectedSkin: 'classic_cat',
        unlockedFlyingSkins: ['default_jet'],
        selectedFlyingSkin: 'default_jet',
        unlockedBallSkins: ['default_ball'],
        selectedBallSkin: 'default_ball',
        unlockedTrails: ['classic_spark'],
        selectedTrail: 'classic_spark',
        customColor: '',
        glowFrameEnabled: false,
        glowFrameColor: 'match',
        fish: 0,
        fishUpdatedAt: null,
        diamonds: 0,
        diamondsUpdatedAt: null,
        basementRewardClaimed: false,
        claimedLists: [],
        lastDailyDiamondClaimDate: null,
        dailyQuests: null,
        uploadedLevels: [],
        uploadedLists: [],
        likedLevels: [],
        likedLists: [],
        creatorPoints: 0,
        stars: 0,
        starsUpdatedAt: null
      };
    }
    if (!cu.hmjProgress || typeof cu.hmjProgress !== 'object') {
      cu.hmjProgress = {};
    }
    const p = cu.hmjProgress;
    if (!p.completedLevels) p.completedLevels = {};
    if (!p.bestPercent) p.bestPercent = {};
    if (!p.secretCoins) p.secretCoins = {};
    if (!Array.isArray(p.claimedGauntlets)) p.claimedGauntlets = [];
    if (!Array.isArray(p.storyCompletedChapters)) p.storyCompletedChapters = [];
    if (!Array.isArray(p.unlockedSkins)) p.unlockedSkins = ['classic_cat'];
    if (!p.unlockedSkins.includes('classic_cat')) p.unlockedSkins.unshift('classic_cat');
    if (!p.selectedSkin) p.selectedSkin = 'classic_cat';
    if (!Array.isArray(p.unlockedFlyingSkins)) p.unlockedFlyingSkins = ['default_jet'];
    if (!p.unlockedFlyingSkins.includes('default_jet')) p.unlockedFlyingSkins.unshift('default_jet');
    if (p.storyRewardClaimed && !p.unlockedFlyingSkins.includes('flying_gamer_cat')) {
      p.unlockedFlyingSkins.push('flying_gamer_cat');
    }
    if (!p.selectedFlyingSkin) p.selectedFlyingSkin = 'default_jet';
    if (!Array.isArray(p.unlockedBallSkins)) p.unlockedBallSkins = ['default_ball'];
    if (!p.unlockedBallSkins.includes('default_ball')) p.unlockedBallSkins.unshift('default_ball');
    const starterList = SEED_LISTS.find(l => l.id === 'list_starter_pack');
    const starterIds = starterList ? (starterList.levelIds || []) : [];
    if (starterIds.length > 0 && starterIds.every(lid => !!p.completedLevels[lid])) {
      if (!p.unlockedBallSkins.includes('orange_smiling_cat')) {
        p.unlockedBallSkins.push('orange_smiling_cat');
      }
    }
    if (!p.selectedBallSkin) p.selectedBallSkin = 'default_ball';
    if (!Array.isArray(p.unlockedTrails)) p.unlockedTrails = ['classic_spark'];
    if (!p.unlockedTrails.includes('classic_spark')) p.unlockedTrails.unshift('classic_spark');
    if (!p.selectedTrail) p.selectedTrail = 'classic_spark';
    if (typeof p.customColor !== 'string') p.customColor = '';
    if (typeof p.glowFrameEnabled !== 'boolean') p.glowFrameEnabled = false;
    if (typeof p.glowFrameColor !== 'string' || !p.glowFrameColor) p.glowFrameColor = 'match';
    if (typeof p.fish !== 'number') p.fish = 0;
    if (typeof p.diamonds !== 'number') p.diamonds = 0;
    if (typeof p.basementRewardClaimed !== 'boolean') p.basementRewardClaimed = false;
    if (!Array.isArray(p.claimedLists)) p.claimedLists = [];
    if (p.lastDailyDiamondClaimDate === undefined) p.lastDailyDiamondClaimDate = null;
    if (!Array.isArray(p.uploadedLevels)) p.uploadedLevels = [];
    if (!Array.isArray(p.uploadedLists)) p.uploadedLists = [];
    if (!Array.isArray(p.likedLevels)) p.likedLevels = [];
    if (!Array.isArray(p.likedLists)) p.likedLists = [];
    if (typeof p.stars !== 'number') p.stars = 0;
    if (typeof p.creatorPoints !== 'number') p.creatorPoints = 0;
    if (p.stars >= 4 && !p.unlockedSkins.includes('cyber_cat')) {
      p.unlockedSkins.push('cyber_cat');
    }
    return p;
  }

  function addFish(delta) {
    const p = getProgress();
    p.fish = Math.max(0, (p.fish || 0) + delta);
    p.fishUpdatedAt = new Date().toISOString();
    return p.fish;
  }

  function addDiamonds(delta) {
    const p = getProgress();
    p.diamonds = Math.max(0, (p.diamonds || 0) + delta);
    p.diamondsUpdatedAt = new Date().toISOString();
    return p.diamonds;
  }

  function getHmjTodayDateKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function ensureDailyQuests(prog = getProgress()) {
    const today = getHmjTodayDateKey();
    if (prog.dailyQuests && prog.dailyQuests.dateKey === today && Array.isArray(prog.dailyQuests.quests) && prog.dailyQuests.quests.length === 3) {
      return prog.dailyQuests;
    }
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const e = pick(DAILY_QUEST_POOLS.easy);
    const n = pick(DAILY_QUEST_POOLS.normal);
    const h = pick(DAILY_QUEST_POOLS.hard);
    prog.dailyQuests = {
      dateKey: today,
      bonusClaimed: false,
      quests: [
        { ...e, rarity: 'easy',   progress: 0, claimed: false },
        { ...n, rarity: 'normal', progress: 0, claimed: false },
        { ...h, rarity: 'hard',   progress: 0, claimed: false }
      ]
    };
    return prog.dailyQuests;
  }

  function incrementDailyQuestProgress(eventType, amount = 1) {
    if (!amount || amount <= 0) return;
    const prog = getProgress();
    const dq = ensureDailyQuests(prog);
    let changed = false;
    for (const q of dq.quests) {
      if (q.type === eventType && q.progress < q.target) {
        q.progress = Math.min(q.target, (q.progress || 0) + amount);
        changed = true;
      }
    }
    if (changed) persistHost();
  }

  function persistHost() {
    try {
      if (typeof window.autoPersistIfEnabled === 'function') {
        window.autoPersistIfEnabled();
      }
    } catch (e) {}
  }

  function toast(msg) {
    try {
      if (typeof window.showToast === 'function') window.showToast(msg);
    } catch (e) {}
  }

  function isOwnerUser() {
    return !!(window.state && window.state.currentUser && window.state.currentUser.isOwner);
  }

  function currentUsername() {
    return (window.state && window.state.currentUser && window.state.currentUser.username) || 'kitty';
  }

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getDiffInfo(diffId) {
    const normalized = diffId === 'demon' ? 'extreme' : diffId;
    return DIFFICULTIES.find(d => d.id === normalized) || DIFFICULTIES[1];
  }

  function getAllPlayableLevelsMap() {
    const map = {};
    MAIN_LEVELS.forEach(l => { map[l.id] = l; });
    map[THE_CHALLENGE_LEVEL.id] = THE_CHALLENGE_LEVEL;
    GAUNTLETS.forEach(g => g.levels.forEach(l => { map[l.id] = l; }));
    STORY_CHAPTERS.forEach(ch => { map[ch.level.id] = ch.level; });
    hmj.communityLevels.forEach(l => { map[l.id] = l; });
    return map;
  }

  // --- CLOUD + CATMSG ACCOUNT PERSISTENCE FOR UPLOADED LEVELS & LISTS ---
  const HMJ_LEVELS_CACHE_KEY = 'catmsg_hmj_levels_cache_v1';
  const HMJ_LISTS_CACHE_KEY = 'catmsg_hmj_lists_cache_v1';

  function readCachedArray(key) {
    try {
      const raw = localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {}
    return [];
  }

  function writeCachedArray(key, arr) {
    try {
      localStorage.setItem(key, JSON.stringify(arr || []));
    } catch (e) {}
  }

  function mergeLevelArrays(arraysList, deletedIdsSet = null) {
    const map = new Map();
    for (const arr of arraysList) {
      if (!Array.isArray(arr)) continue;
      for (const lv of arr) {
        if (!lv || !lv.id) continue;
        if (deletedIdsSet && deletedIdsSet.has(lv.id)) continue;
        const prev = map.get(lv.id);
        if (!prev) {
          map.set(lv.id, lv);
        } else {
          const prevTs = prev.updatedAt || prev.createdAt || 0;
          const nextTs = lv.updatedAt || lv.createdAt || 0;
          const winner = nextTs >= prevTs ? { ...prev, ...lv } : { ...lv, ...prev };
          winner.likes = Math.max(prev.likes || 0, lv.likes || 0);
          winner.plays = Math.max(prev.plays || 0, lv.plays || 0);
          if (prev.rated || lv.rated) {
            winner.rated = true;
            if (!winner.stars) winner.stars = prev.stars || lv.stars || 3;
          }
          map.set(lv.id, winner);
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }

  function mergeListArrays(arraysList) {
    const map = new Map();
    for (const arr of arraysList) {
      if (!Array.isArray(arr)) continue;
      for (const ls of arr) {
        if (!ls || !ls.id) continue;
        const prev = map.get(ls.id);
        if (!prev) map.set(ls.id, ls);
        else {
          map.set(ls.id, {
            ...prev,
            ...ls,
            likes: Math.max(prev.likes || 0, ls.likes || 0)
          });
        }
      }
    }
    // Always keep official hardest list up to date as Meow Extreme Training (Extreme)
    if (map.has('list_pro_training')) {
      const cur = map.get('list_pro_training');
      map.set('list_pro_training', {
        ...cur,
        name: 'Meow Extreme Training',
        difficulty: 'extreme'
      });
    }
    return Array.from(map.values());
  }

  function hydrateAccountUploadedLevels() {
    const prog = getProgress();
    const cachedLevels = readCachedArray(HMJ_LEVELS_CACHE_KEY);
    const cachedLists = readCachedArray(HMJ_LISTS_CACHE_KEY);
    hmj.communityLevels = mergeLevelArrays([
      SEED_COMMUNITY_LEVELS,
      cachedLevels,
      prog.uploadedLevels,
      hmj.communityLevels
    ]);
    hmj.communityLists = mergeListArrays([
      SEED_LISTS,
      cachedLists,
      prog.uploadedLists,
      hmj.communityLists
    ]);
  }

  function syncAccountLevelsFromCommunity() {
    const prog = getProgress();
    const myU = currentUsername().toLowerCase();
    const myFromCommunity = hmj.communityLevels.filter(
      l => l && l.id && !SEED_COMMUNITY_LEVELS.some(s => s.id === l.id) &&
        String(l.creator || '').toLowerCase() === myU
    );
    if (myFromCommunity.length > 0) {
      prog.uploadedLevels = mergeLevelArrays([prog.uploadedLevels, myFromCommunity]);
    }
    const myListsFromCommunity = hmj.communityLists.filter(
      l => l && l.id && !SEED_LISTS.some(s => s.id === l.id) &&
        String(l.creator || '').toLowerCase() === myU
    );
    if (myListsFromCommunity.length > 0) {
      prog.uploadedLists = mergeListArrays([prog.uploadedLists, myListsFromCommunity]);
    }
  }

  async function syncCloudGameData() {
    hydrateAccountUploadedLevels();
    const prog = getProgress();
    try {
      const [lvRes, lsRes] = await Promise.all([
        fetch('/api/userdata?key=__hmj_levels__', { cache: 'no-store' }),
        fetch('/api/userdata?key=__hmj_lists__', { cache: 'no-store' })
      ]);
      let needsCloudReuploadLevels = false;
      let needsCloudReuploadLists = false;

      if (lvRes.ok) {
        const d = await lvRes.json();
        const cloudLevels = (d && d.found && d.snapshot && Array.isArray(d.snapshot.levels)) ? d.snapshot.levels : [];
        const cloudIds = new Set(cloudLevels.map(l => l && l.id));
        if (prog.uploadedLevels.some(l => l && l.id && !cloudIds.has(l.id))) {
          needsCloudReuploadLevels = true;
        }
        hmj.communityLevels = mergeLevelArrays([
          SEED_COMMUNITY_LEVELS,
          cloudLevels,
          prog.uploadedLevels,
          hmj.communityLevels
        ]);
        writeCachedArray(HMJ_LEVELS_CACHE_KEY, hmj.communityLevels);
        syncAccountLevelsFromCommunity();
      }
      if (lsRes.ok) {
        const d = await lsRes.json();
        const cloudLists = (d && d.found && d.snapshot && Array.isArray(d.snapshot.lists)) ? d.snapshot.lists : [];
        const cloudIds = new Set(cloudLists.map(l => l && l.id));
        if (prog.uploadedLists.some(l => l && l.id && !cloudIds.has(l.id))) {
          needsCloudReuploadLists = true;
        }
        hmj.communityLists = mergeListArrays([
          SEED_LISTS,
          cloudLists,
          prog.uploadedLists,
          hmj.communityLists
        ]);
        writeCachedArray(HMJ_LISTS_CACHE_KEY, hmj.communityLists);
        syncAccountLevelsFromCommunity();
      }
      if (needsCloudReuploadLevels) saveCloudLevels();
      if (needsCloudReuploadLists) saveCloudLists();
      if (hmj.tab === 'online' || hmj.tab === 'lists') renderHmj();
    } catch (e) {}
  }

  async function saveCloudLevels(deletedIds = []) {
    writeCachedArray(HMJ_LEVELS_CACHE_KEY, hmj.communityLevels);
    syncAccountLevelsFromCommunity();
    persistHost();
    try {
      await fetch('/api/userdata?key=__hmj_levels__', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          updatedAt: Date.now(),
          deletedIds: Array.isArray(deletedIds) ? deletedIds : [],
          levels: hmj.communityLevels
        })
      });
    } catch (e) {}
  }

  async function saveCloudLists() {
    writeCachedArray(HMJ_LISTS_CACHE_KEY, hmj.communityLists);
    syncAccountLevelsFromCommunity();
    persistHost();
    try {
      await fetch('/api/userdata?key=__hmj_lists__', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updatedAt: Date.now(), lists: hmj.communityLists })
      });
    } catch (e) {}
  }

  // --- GEOMETRY DASH PHYSICS & GAME LOOP ---
  function getSkinObj() {
    const p = getProgress();
    return CUBE_SKINS.find(s => s.id === p.selectedSkin) || CUBE_SKINS[0];
  }

  function getTrailObj() {
    const p = getProgress();
    return TRAILS.find(t => t.id === p.selectedTrail) || TRAILS[0];
  }

  const SKIN_IMG_CACHE = {};
  function getSkinImage(skin) {
    if (!skin || !skin.imageUrl) return null;
    if (!SKIN_IMG_CACHE[skin.imageUrl]) {
      const img = new Image();
      img.src = skin.imageUrl;
      SKIN_IMG_CACHE[skin.imageUrl] = img;
    }
    const img = SKIN_IMG_CACHE[skin.imageUrl];
    return (img && img.complete && img.naturalWidth > 0) ? img : null;
  }
  // Preload custom skin images immediately
  CUBE_SKINS.forEach(sk => { if (sk.imageUrl) getSkinImage(sk); });

  function renderSkinGlyphHtml(skin, sizePx = 38) {
    if (skin && skin.imageUrl) {
      return `<img src="${skin.imageUrl}" alt="${esc(skin.name)}" style="width:${sizePx}px;height:${sizePx}px;object-fit:contain;display:block" />`;
    }
    return skin ? skin.emoji : '🐱';
  }

  function getFlyingSkinObj() {
    const p = getProgress();
    return FLYING_SKINS.find(f => f.id === p.selectedFlyingSkin) || FLYING_SKINS[0];
  }

  function getBallSkinObj() {
    const p = getProgress();
    return BALL_SKINS.find(b => b.id === p.selectedBallSkin) || BALL_SKINS[0];
  }

  function getResolvedPlayerStyle(nowSec = 0) {
    const p = getProgress();
    const skin = getSkinObj();
    const flyingSkin = getFlyingSkinObj();
    const ballSkin = getBallSkinObj();
    const trail = getTrailObj();
    const bodyColor = (p.customColor && p.customColor.trim()) ? p.customColor.trim() : skin.body;
    const borderColor = (p.customColor && p.customColor.trim()) ? '#FFFFFF' : skin.border;
    let glowColor = bodyColor;
    if (p.glowFrameColor === 'rainbow') {
      glowColor = `hsl(${Math.floor((nowSec * 140) % 360)}, 95%, 64%)`;
    } else if (p.glowFrameColor && p.glowFrameColor !== 'match') {
      glowColor = p.glowFrameColor;
    }
    return {
      skin,
      flyingSkin,
      ballSkin,
      trail,
      emoji: skin.emoji,
      bodyColor,
      borderColor,
      customColor: (p.customColor && p.customColor.trim()) ? p.customColor.trim() : '',
      glowFrameEnabled: !!p.glowFrameEnabled,
      glowColor
    };
  }

  function drawOrangeSmilingRollingCat(ctx, r, style) {
    const glowEnabled = !!style.glowFrameEnabled;
    const rimCol = glowEnabled ? style.glowColor : '#C2410C';
    const teeth = 8;

    // 1. Notched orange-gold GD Ball gear rim
    ctx.fillStyle = glowEnabled ? style.glowColor : '#EA580C';
    ctx.beginPath();
    for (let t = 0; t < teeth * 2; t++) {
      const ang = (t * Math.PI) / teeth;
      const rad = (t % 2 === 0) ? (r + 3.2) : (r - 1.2);
      const tx = Math.cos(ang) * rad;
      const ty = Math.sin(ang) * rad;
      if (t === 0) ctx.moveTo(tx, ty);
      else ctx.lineTo(tx, ty);
    }
    ctx.closePath();
    ctx.fill();

    // 2. Cute orange cat ears with pink inner triangles
    ctx.shadowBlur = 0;
    const drawEar = (side) => {
      ctx.fillStyle = '#FB923C';
      ctx.strokeStyle = rimCol;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(side * 9, -8);
      ctx.lineTo(side * 12, -16.5);
      ctx.lineTo(side * 2.5, -12.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FBCFE8';
      ctx.beginPath();
      ctx.moveTo(side * 7.8, -9.5);
      ctx.lineTo(side * 10.2, -14.2);
      ctx.lineTo(side * 4.2, -11.8);
      ctx.closePath();
      ctx.fill();
    };
    drawEar(-1);
    drawEar(1);

    // 3. Cheerful bright-orange circular cat face
    const faceGrad = ctx.createRadialGradient(-3, -4, 2, 0, 0, r);
    faceGrad.addColorStop(0, '#FDBA74');
    faceGrad.addColorStop(0.55, '#FB923C');
    faceGrad.addColorStop(1, '#EA580C');
    ctx.fillStyle = faceGrad;
    ctx.strokeStyle = rimCol;
    ctx.lineWidth = glowEnabled ? 2.8 : 2.1;
    ctx.beginPath();
    ctx.arc(0, 0, r - 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (glowEnabled) {
      ctx.strokeStyle = style.glowColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r + 5, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 4. Orange tabby forehead stripes
    ctx.strokeStyle = '#C2410C';
    ctx.lineWidth = 1.7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -r + 3.5); ctx.lineTo(0, -r + 7.5);
    ctx.moveTo(-4, -r + 4.3); ctx.lineTo(-3.2, -r + 7.5);
    ctx.moveTo(4, -r + 4.3); ctx.lineTo(3.2, -r + 7.5);
    ctx.stroke();

    // 5. Happy smiling curved eyes (^  ^)
    ctx.strokeStyle = '#1E1B2E';
    ctx.lineWidth = 2.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-5, -2, 2.6, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(5, -2, 2.6, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    // 7. Cute pink triangle nose
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.moveTo(-2, 0.5);
    ctx.lineTo(2, 0.5);
    ctx.lineTo(0, 2.8);
    ctx.closePath();
    ctx.fill();

    // 8. Big happy smiling cat mouth!
    ctx.strokeStyle = '#1E1B2E';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, 2.8);
    ctx.quadraticCurveTo(-2.5, 6.2, -5.2, 3.8);
    ctx.moveTo(0, 2.8);
    ctx.quadraticCurveTo(2.5, 6.2, 5.2, 3.8);
    ctx.stroke();

    // 9. Cute cat whiskers
    ctx.strokeStyle = 'rgba(67, 20, 7, 0.72)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-7.5, 0.8); ctx.lineTo(-12, 0);
    ctx.moveTo(-7.5, 2.8); ctx.lineTo(-11.8, 3.5);
    ctx.moveTo(7.5, 0.8); ctx.lineTo(12, 0);
    ctx.moveTo(7.5, 2.8); ctx.lineTo(11.8, 3.5);
    ctx.stroke();
  }

  function renderOrangeSmilingBallSvg(size = 58, glowCol = '#FB923C', glowOn = false) {
    const rim = glowOn ? glowCol : '#C2410C';
    const outer = glowOn ? glowCol : '#EA580C';
    return `
      <svg width="${size}" height="${size}" viewBox="-22 -22 44 44" style="overflow:visible;${glowOn ? `filter:drop-shadow(0 0 7px ${glowCol})` : ''}">
        <defs>
          <radialGradient id="hmjOrangeCatGrad" cx="38%" cy="34%" r="65%">
            <stop offset="0%" stop-color="#FDBA74"/>
            <stop offset="55%" stop-color="#FB923C"/>
            <stop offset="100%" stop-color="#EA580C"/>
          </radialGradient>
        </defs>
        <polygon points="19,0 13.7,5.7 13.4,13.4 5.7,13.7 0,19 -5.7,13.7 -13.4,13.4 -13.7,5.7 -19,0 -13.7,-5.7 -13.4,-13.4 -5.7,-13.7 0,-19 5.7,-13.7 13.4,-13.4 13.7,-5.7" fill="${outer}"/>
        <polygon points="-9,-8 -12,-17 -2.5,-12.5" fill="#FB923C" stroke="${rim}" stroke-width="1.6"/>
        <polygon points="-7.8,-9.5 -10.2,-14.5 -4.2,-11.8" fill="#FBCFE8"/>
        <polygon points="9,-8 12,-17 2.5,-12.5" fill="#FB923C" stroke="${rim}" stroke-width="1.6"/>
        <polygon points="7.8,-9.5 10.2,-14.5 4.2,-11.8" fill="#FBCFE8"/>
        <circle cx="0" cy="0" r="14.8" fill="url(#hmjOrangeCatGrad)" stroke="${rim}" stroke-width="2.1"/>
        <path d="M 0 -12.5 L 0 -8.5 M -4 -11.7 L -3.2 -8.5 M 4 -11.7 L 3.2 -8.5" stroke="#C2410C" stroke-width="1.7" stroke-linecap="round"/>
        <path d="M -7.3 -2.2 Q -5 -5.4 -2.7 -2.2" fill="none" stroke="#1E1B2E" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M 2.7 -2.2 Q 5 -5.4 7.3 -2.2" fill="none" stroke="#1E1B2E" stroke-width="2.1" stroke-linecap="round"/>
        <polygon points="-2,0.5 2,0.5 0,2.8" fill="#FB7185"/>
        <path d="M 0 2.8 Q -2.5 6.4 -5.4 3.8 M 0 2.8 Q 2.5 6.4 5.4 3.8" fill="none" stroke="#1E1B2E" stroke-width="1.9" stroke-linecap="round"/>
        <path d="M -7.5 0.8 L -12 0 M -7.5 2.8 L -11.8 3.5 M 7.5 0.8 L 12 0 M 7.5 2.8 L 11.8 3.5" stroke="rgba(67,20,7,0.72)" stroke-width="1.1" stroke-linecap="round"/>
      </svg>
    `;
  }

  function drawFlyingGamerCat(ctx, style, play, now) {
    // Superman-flying Gamer Cat with gaming headphones & console controller in outstretched hands!
    const furCol = style.customColor || '#10B981';
    const trimCol = style.glowFrameEnabled ? style.glowColor : '#A7F3D0';
    const wave = Math.sin(now * 16) * 2.5;

    ctx.save();

    if (style.glowFrameEnabled) {
      ctx.shadowColor = style.glowColor;
      ctx.shadowBlur = 18;
    }

    // 1. Billowing Neon Gamer Cape (Superman style!)
    ctx.fillStyle = '#059669';
    ctx.strokeStyle = trimCol;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(4, -5);
    ctx.quadraticCurveTo(-12, -13 + wave * 0.6, -27, -7 + wave);
    ctx.lineTo(-23, 4 + wave * 0.7);
    ctx.quadraticCurveTo(-10, 2, 2, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 2. Streaming Cat Tail behind back legs
    ctx.strokeStyle = furCol;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, 4);
    ctx.quadraticCurveTo(-22, 10 - wave * 0.6, -29, 3 - wave);
    ctx.stroke();
    ctx.strokeStyle = '#A7F3D0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-25, 6 - wave * 0.8);
    ctx.lineTo(-29, 3 - wave);
    ctx.stroke();

    // 3. Back legs stretched straight back in Superman flight pose
    ctx.fillStyle = furCol;
    ctx.strokeStyle = trimCol;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-21, 1, 11, 5.5, 3);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-19, 6, 10, 5, 3);
    ctx.fill();
    ctx.stroke();

    // Boost shimmer sparks from feet when thrusting
    if (play.holding) {
      ctx.fillStyle = '#34D399';
      ctx.beginPath();
      ctx.moveTo(-22, 3);
      ctx.lineTo(-32 - Math.random() * 8, 6);
      ctx.lineTo(-22, 9);
      ctx.closePath();
      ctx.fill();
    }

    // 4. Horizontal Cat Torso (Emerald Gamer VIP look!)
    ctx.fillStyle = furCol;
    ctx.strokeStyle = trimCol;
    ctx.lineWidth = style.glowFrameEnabled ? 2.6 : 2;
    ctx.beginPath();
    ctx.roundRect(-13, -6, 22, 14, 6);
    ctx.fill();
    ctx.stroke();

    // 5. Outstretched Front Arms (Superman flying position!)
    ctx.fillStyle = furCol;
    ctx.strokeStyle = trimCol;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(7, -3, 14, 5.5, 3);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(6, 3, 14, 5, 3);
    ctx.fill();
    ctx.stroke();

    // 6. Console Controller held right in outstretched hands!
    ctx.save();
    ctx.shadowBlur = 0;
    ctx.translate(22, 2);
    // Gamepad shell + grips
    ctx.fillStyle = '#181825';
    ctx.strokeStyle = '#A7F3D0';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-5, -6, 11, 12, 3.5);
    ctx.fill();
    ctx.stroke();
    // Glowing emerald power button on controller
    ctx.fillStyle = '#10B981';
    ctx.beginPath();
    ctx.arc(0.5, -2.5, 2, 0, Math.PI * 2);
    ctx.fill();
    // Mini console buttons
    ctx.fillStyle = '#22C55E'; ctx.fillRect(2, 1.5, 1.8, 1.8);
    ctx.fillStyle = '#EF4444'; ctx.fillRect(3.8, 0, 1.8, 1.8);
    ctx.fillStyle = '#3B82F6'; ctx.fillRect(-2.5, 1, 2, 2);
    ctx.fillStyle = '#FFD166'; ctx.fillRect(-2.5, -3.5, 1.8, 1.8);
    ctx.restore();

    // 7. Cat Head facing forward
    ctx.fillStyle = furCol;
    ctx.strokeStyle = trimCol;
    ctx.lineWidth = 2;
    // Left & Right triangular cat ears
    ctx.beginPath();
    ctx.moveTo(3, -10); ctx.lineTo(5, -18); ctx.lineTo(10, -12); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(9, -11); ctx.lineTo(13, -18); ctx.lineTo(15, -10); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Inner ear mint
    ctx.fillStyle = '#A7F3D0';
    ctx.beginPath();
    ctx.moveTo(5.2, -12); ctx.lineTo(6.2, -15.5); ctx.lineTo(8.5, -12.5); ctx.closePath();
    ctx.fill();

    // Round cat head
    ctx.fillStyle = furCol;
    ctx.beginPath();
    ctx.arc(10, -7, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute Gamer Cat face (looking forward)
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#14121D';
    ctx.beginPath(); ctx.arc(13.5, -8.5, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(14, -9, 0.6, 0, Math.PI * 2); ctx.fill();
    // Nose & smile
    ctx.fillStyle = '#FF7EB6';
    ctx.beginPath(); ctx.arc(16.5, -6.5, 1.1, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#14121D';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(15.2, -5.2, 1.5, 0.1, Math.PI - 0.1); ctx.stroke();

    // 8. Gaming Headphones over the Cat's Head!
    ctx.strokeStyle = '#1E1B2E';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(9.5, -7.5, 8.8, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(9.5, -7.5, 9.2, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    // Glowing Emerald Earcup
    ctx.fillStyle = '#181825';
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(5, -10.5, 5.5, 7.5, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#10B981';
    ctx.fillRect(6.5, -8.5, 2.5, 3.5);

    // Headset boom mic pointing toward mouth
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(9, -4);
    ctx.quadraticCurveTo(13, -2, 15.5, -4);
    ctx.stroke();

    // Optional outer glowing frame ring when Free Glowing Frame is enabled
    if (style.glowFrameEnabled) {
      ctx.strokeStyle = style.glowColor;
      ctx.lineWidth = 1.6;
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.roundRect(-24, -19, 53, 33, 12);
      ctx.stroke();
    }

    ctx.restore();
  }

  function renderFlyingGamerCatSvg(furColor = '#10B981', glowColor = '#34D399', glowEnabled = false) {
    const fc = furColor || '#10B981';
    const gc = glowEnabled ? (glowColor || '#34D399') : '#A7F3D0';
    const filter = glowEnabled ? `filter:drop-shadow(0 0 8px ${gc})` : '';
    return `
      <svg viewBox="-32 -22 68 40" width="96" height="56" style="overflow:visible;${filter}">
        <!-- Superman Cape -->
        <path d="M 4 -5 Q -12 -13 -27 -7 L -23 4 Q -10 2 2 3 Z" fill="#059669" stroke="${gc}" stroke-width="1.6"/>
        <!-- Tail -->
        <path d="M -14 4 Q -22 10 -29 3" fill="none" stroke="${fc}" stroke-width="4" stroke-linecap="round"/>
        <path d="M -25 6 L -29 3" fill="none" stroke="#A7F3D0" stroke-width="2" stroke-linecap="round"/>
        <!-- Back legs (Superman flight pose) -->
        <rect x="-21" y="1" width="11" height="5.5" rx="2.7" fill="${fc}" stroke="${gc}" stroke-width="1.5"/>
        <rect x="-19" y="6" width="10" height="5" rx="2.5" fill="${fc}" stroke="${gc}" stroke-width="1.5"/>
        <!-- Torso -->
        <rect x="-13" y="-6" width="22" height="14" rx="6" fill="${fc}" stroke="${gc}" stroke-width="1.8"/>
        <!-- Outstretched Arms -->
        <rect x="7" y="-3" width="14" height="5.5" rx="2.7" fill="${fc}" stroke="${gc}" stroke-width="1.5"/>
        <rect x="6" y="3" width="14" height="5" rx="2.5" fill="${fc}" stroke="${gc}" stroke-width="1.5"/>
        <!-- Console Controller in Hands -->
        <g transform="translate(22,2)">
          <rect x="-5" y="-6" width="11" height="12" rx="3.5" fill="#181825" stroke="#A7F3D0" stroke-width="1.3"/>
          <circle cx="0.5" cy="-2.5" r="2" fill="#10B981"/>
          <rect x="2" y="1.5" width="1.8" height="1.8" fill="#22C55E"/>
          <rect x="3.8" y="0" width="1.8" height="1.8" fill="#EF4444"/>
          <rect x="-2.5" y="1" width="2" height="2" fill="#3B82F6"/>
          <rect x="-2.5" y="-3.5" width="1.8" height="1.8" fill="#FFD166"/>
        </g>
        <!-- Cat Ears & Head -->
        <polygon points="3,-10 5,-18 10,-12" fill="${fc}" stroke="${gc}" stroke-width="1.6"/>
        <polygon points="9,-11 13,-18 15,-10" fill="${fc}" stroke="${gc}" stroke-width="1.6"/>
        <circle cx="10" cy="-7" r="8" fill="${fc}" stroke="${gc}" stroke-width="1.8"/>
        <!-- Face -->
        <circle cx="13.5" cy="-8.5" r="1.6" fill="#14121D"/>
        <circle cx="14" cy="-9" r="0.6" fill="#FFFFFF"/>
        <circle cx="16.5" cy="-6.5" r="1.1" fill="#FF7EB6"/>
        <!-- Gaming Headphones -->
        <path d="M 1.2 -9.8 A 8.8 8.8 0 0 1 18.2 -9.5" fill="none" stroke="#1E1B2E" stroke-width="3"/>
        <path d="M 1.6 -10.2 A 9.2 9.2 0 0 1 17.8 -9.9" fill="none" stroke="#34D399" stroke-width="1.2"/>
        <rect x="5" y="-10.5" width="5.5" height="7.5" rx="2.5" fill="#181825" stroke="#34D399" stroke-width="1.6"/>
        <rect x="6.5" y="-8.5" width="2.5" height="3.5" fill="#10B981"/>
        <path d="M 9 -4 Q 13 -2 15.5 -4" fill="none" stroke="#34D399" stroke-width="1.3"/>
      </svg>
    `;
  }

  function resetRun(useCheckpoint = false) {
    const lv = hmj.activeLevel;
    if (!lv) return;
    const play = hmj.play;

    // Determine finish X coordinate
    let maxFinishX = 0;
    let maxObjX = 25;
    for (const o of (lv.objects || [])) {
      if (o.x > maxObjX) maxObjX = o.x;
      if (o.type === 'finish' && o.x * TILE > maxFinishX) maxFinishX = o.x * TILE;
    }
    play.finishX = maxFinishX > 0 ? maxFinishX : (maxObjX + 6) * TILE;

    const cp = (useCheckpoint && play.practiceMode && play.checkpoints.length > 0)
      ? play.checkpoints[play.checkpoints.length - 1]
      : null;

    if (cp) {
      play.player = {
        x: cp.x,
        y: cp.y,
        vy: 0,
        size: 32,
        rot: 0,
        mode: cp.mode,
        gravityDir: cp.gravityDir === -1 ? -1 : 1,
        speedMult: cp.speedMult,
        onGround: cp.onGround,
        ballCoyoteTimer: cp.onGround ? 0.075 : 0,
        dead: false
      };
    } else {
      play.player = {
        x: 2 * TILE,
        y: GROUND_Y - 32,
        vy: 0,
        size: 32,
        rot: 0,
        mode: 'cube', // 'cube' | 'ship' | 'ball'
        gravityDir: 1, // 1 = normal gravity (down), -1 = inverted gravity (up, Rolling Cat)
        speedMult: 1,
        onGround: true,
        ballCoyoteTimer: 0.075,
        dead: false
      };
      play.collectedCoins = new Set();
    }
    play.ballFlipBufferTimer = 0;
    play.usedOrbs = new Set();
    play.particles = [];
    play.trail = [];
    play.won = false;
    play.deadTimer = 0;
    play.paused = false;
    play.lastTs = performance.now();
    SFX.startBeat(lv.bpm || 138);
  }

  function spawnParticles(x, y, color, count = 14, speed = 220) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * speed;
      hmj.play.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        size: 4 + Math.random() * 6,
        color
      });
    }
  }

  function startLevel(level, context) {
    stopEngine();
    hmj.returnTab = hmj.tab === 'play' ? hmj.returnTab : hmj.tab;
    hmj.activeLevel = level;
    hmj.activeContext = context || { type: 'main' };
    hmj.tab = 'play';
    hmj.play.attempts = 1;
    hmj.play.checkpoints = [];
    hmj.play.practiceMode = false;
    hmj.play.holding = false;
    hmj.play.justPressed = false;
    hmj.play.ballFlipBufferTimer = 0;
    hmj.play.progressPct = 0;
    incrementDailyQuestProgress('attempts', 1);

    // Increment online play count if community level
    if (context && context.type === 'online') {
      const target = hmj.communityLevels.find(l => l.id === level.id);
      if (target) {
        target.plays = (target.plays || 0) + 1;
        saveCloudLevels();
      }
    }

    renderHmj();
    resetRun(false);
    hmj.play.running = true;
    hmj.play.rafId = requestAnimationFrame(gameTick);
  }

  function stopEngine() {
    hmj.play.running = false;
    if (hmj.play.rafId) {
      cancelAnimationFrame(hmj.play.rafId);
      hmj.play.rafId = null;
    }
    SFX.stopBeat();
  }

  function handleLevelVictory() {
    const play = hmj.play;
    const lv = hmj.activeLevel;
    const ctx = hmj.activeContext || {};
    play.won = true;
    play.progressPct = 100;
    SFX.stopBeat();
    SFX.victory();
    spawnParticles(play.player.x, play.player.y, '#FFD166', 40, 320);

    const prog = getProgress();
    const isPractice = play.practiceMode;
    let rewardMsg = '';

    if (!isPractice) {
      const alreadyDone = !!prog.completedLevels[lv.id];
      prog.completedLevels[lv.id] = true;
      prog.bestPercent[lv.id] = 100;

      // Save secret coins collected
      const prevCoins = prog.secretCoins[lv.id] || 0;
      if (play.collectedCoins.size > prevCoins) {
        prog.secretCoins[lv.id] = play.collectedCoins.size;
      }

      // Award Stars & Fish on first normal-mode completion
      if (!alreadyDone) {
        const starGain = lv.stars || (lv.rated ? 3 : 1);
        prog.stars = (prog.stars || 0) + starGain;
        prog.starsUpdatedAt = new Date().toISOString();
        if (prog.stars >= 4 && !prog.unlockedSkins.includes('cyber_cat')) {
          prog.unlockedSkins.push('cyber_cat');
        }
        const isOnlineLevel = ctx.type === 'online' || hmj.communityLevels.some(cl => cl.id === lv.id);
        const fishBonus = isOnlineLevel ? (starGain * 5) : (lv.rewardFish || 12);
        addFish(fishBonus);
        rewardMsg = `+${starGain} ⭐ & +${fishBonus} 🐟 Fish!`;
      }

      if (ctx.type === 'challenge') {
        prog.challengeCompleted = true;
      }
      if (ctx.type === 'story' && ctx.chapterId) {
        if (!prog.storyCompletedChapters.includes(ctx.chapterId)) {
          prog.storyCompletedChapters.push(ctx.chapterId);
          rewardMsg = `🔧 Repaired ${STORY_CHAPTERS[ctx.storyIdx].partName}! ` + rewardMsg;
        }
      }
      if (ctx.type === 'editor') {
        hmj.editor.verified = true;
        rewardMsg = '✅ Level Verified! Ready to publish online!';
      }

      if (typeof window.incrementNewYearChallenge === 'function') {
        window.incrementNewYearChallenge('nyCompleteHmjLevel', 1);
      }

      // Check Starter Cat Pack List completion reward: Orange Smiling Rolling Cat skin!
      const starterList = SEED_LISTS.find(l => l.id === 'list_starter_pack');
      const starterIds = starterList ? (starterList.levelIds || []) : [];
      if (starterIds.length > 0 && starterIds.every(lid => !!prog.completedLevels[lid])) {
        if (!Array.isArray(prog.unlockedBallSkins)) prog.unlockedBallSkins = ['default_ball'];
        if (!prog.unlockedBallSkins.includes('orange_smiling_cat')) {
          prog.unlockedBallSkins.push('orange_smiling_cat');
          prog.selectedBallSkin = 'orange_smiling_cat';
          rewardMsg = (rewardMsg ? rewardMsg + ' ' : '') + '🍊😸 Starter Cat Pack Complete! Unlocked Orange Smiling Rolling Cat Skin!';
        }
      }

      // Check Meow Extreme Training List completion reward: +10 Diamonds!
      const extremeList = SEED_LISTS.find(l => l.id === 'list_pro_training');
      const extremeIds = extremeList ? (extremeList.levelIds || []) : [];
      if (extremeIds.length > 0 && extremeIds.every(lid => !!prog.completedLevels[lid])) {
        if (!Array.isArray(prog.claimedLists)) prog.claimedLists = [];
        if (!prog.claimedLists.includes('list_pro_training')) {
          prog.claimedLists.push('list_pro_training');
          addDiamonds(10);
          rewardMsg = (rewardMsg ? rewardMsg + ' ' : '') + '💎 Meow Extreme Training Complete! +10 💎 Diamonds!';
        }
      }

      // Daily Quests progress tracking
      incrementDailyQuestProgress('wins', 1);
      incrementDailyQuestProgress('reach50', 1);
      if (play.collectedCoins.size > 0) incrementDailyQuestProgress('coins', play.collectedCoins.size);
      const isOnlineWin = ctx.type === 'online' || hmj.communityLevels.some(cl => cl.id === lv.id);
      if (isOnlineWin) incrementDailyQuestProgress('onlineWins', 1);
      if (lv.difficulty === 'hard' || lv.difficulty === 'insane' || lv.difficulty === 'extreme') {
        incrementDailyQuestProgress('hardWins', 1);
      }
      if (!alreadyDone) {
        const starGain = lv.stars || (lv.rated ? 3 : 1);
        incrementDailyQuestProgress('stars', starGain);
      }

      persistHost();
    } else {
      rewardMsg = 'Practice Complete! Try Normal Mode for Stars & 🐟 Fish!';
    }

    updateHudDom();
    const banner = document.getElementById('hmj-victory-overlay');
    if (banner) {
      banner.style.display = 'flex';
      const sub = document.getElementById('hmj-victory-sub');
      if (sub) {
        sub.textContent = rewardMsg || `Completed ${lv.name} in ${play.attempts} attempt(s)!`;
      }
    }
    if (rewardMsg) toast('🎉 ' + rewardMsg);
  }

  function killPlayer() {
    const play = hmj.play;
    if (play.player.dead || play.won) return;
    play.player.dead = true;
    play.deadTimer = 0.55;
    SFX.crash();
    const style = getResolvedPlayerStyle(performance.now() / 1000);
    spawnParticles(play.player.x + 16, play.player.y + 16, style.bodyColor, 22, 270);

    // Save best %
    if (!play.practiceMode && hmj.activeLevel) {
      const prog = getProgress();
      const pct = Math.min(99, Math.max(0, Math.floor(play.progressPct)));
      if (pct >= 50) incrementDailyQuestProgress('reach50', 1);
      if (pct > (prog.bestPercent[hmj.activeLevel.id] || 0)) {
        prog.bestPercent[hmj.activeLevel.id] = pct;
        persistHost();
      }
    }
  }

  function updatePhysics(dt) {
    const play = hmj.play;
    const lv = hmj.activeLevel;
    const p = play.player;
    if (!lv || !p) return;

    // Update particles
    for (let i = play.particles.length - 1; i >= 0; i--) {
      const pt = play.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 600 * dt;
      pt.life -= dt;
      if (pt.life <= 0) play.particles.splice(i, 1);
    }

    if (play.won || play.paused) return;

    if (p.dead) {
      play.deadTimer -= dt;
      if (play.deadTimer <= 0) {
        play.attempts++;
        resetRun(play.practiceMode);
        updateHudDom();
      }
      return;
    }

    const baseSpeed = lv.baseSpeed || 315;
    const vx = baseSpeed * p.speedMult;
    const prevY = p.y;
    const prevBottom = prevY + p.size;

    // Horizontal advance
    p.x += vx * dt;

    // Vertical physics
    if (p.mode === 'cube') {
      p.gravityDir = 1;
      const GRAVITY = 2150;
      const JUMP_V = -695;
      if (p.onGround && (play.holding || play.justPressed)) {
        p.vy = JUMP_V;
        p.onGround = false;
        SFX.jump();
        spawnParticles(p.x + p.size / 2, p.y + p.size, getResolvedPlayerStyle(performance.now() / 1000).bodyColor, 5, 110);
      }
      p.vy += GRAVITY * dt;
      if (p.vy > 1050) p.vy = 1050;
      p.y += p.vy * dt;

      if (!p.onGround) {
        p.rot += 6.8 * dt;
      } else {
        // Snap rotation nicely to nearest 90°
        const snap = Math.round(p.rot / (Math.PI / 2)) * (Math.PI / 2);
        p.rot += (snap - p.rot) * Math.min(1, 20 * dt);
      }
    } else if (p.mode === 'ball') {
      // Rolling Cat (Geometry Dash Ball gamemode): 1 tap on a floor, ceiling, or block surface = 1 gravity flip!
      // Uses GD-style click buffering + edge coyote grace so every single tap counts in main & online levels,
      // while NEVER auto-flipping from holding or when landing on a block after coming down from the ceiling.
      const BALL_GRAVITY = 2450;
      const canFlipNow = p.onGround || (p.ballCoyoteTimer || 0) > 0;
      const hasFlipInput = play.justPressed || (play.ballFlipBufferTimer || 0) > 0;
      if (canFlipNow && hasFlipInput) {
        const gDir = p.gravityDir === -1 ? -1 : 1;
        p.gravityDir = -gDir;
        p.vy = p.gravityDir * 260;
        p.onGround = false;
        p.ballCoyoteTimer = 0;
        play.justPressed = false;
        play.ballFlipBufferTimer = 0;
        SFX.jump();
        const burstY = gDir === 1 ? (p.y + p.size) : p.y;
        spawnParticles(p.x + p.size / 2, burstY, '#FF5A5F', 7, 145);
      }
      const activeDir = p.gravityDir === -1 ? -1 : 1;
      p.vy += BALL_GRAVITY * activeDir * dt;
      if (p.vy > 980) p.vy = 980;
      if (p.vy < -980) p.vy = -980;
      p.y += p.vy * dt;

      // Continuous GD Ball rolling spin (clockwise on floor, counter-clockwise on ceiling)
      p.rot += activeDir * 11.5 * p.speedMult * dt;
    } else {
      // Ship mode: hold to thrust upward, release to descend
      p.gravityDir = 1;
      const THRUST = -1350;
      const FALL = 1150;
      p.vy += (play.holding ? THRUST : FALL) * dt;
      if (p.vy < -440) p.vy = -440;
      if (p.vy > 480) p.vy = 480;
      p.y += p.vy * dt;
      p.rot = Math.max(-0.55, Math.min(0.55, p.vy / 720));
      if (p.y < 18) { p.y = 18; if (p.vy < 0) p.vy = 0; }
    }

    p.onGround = false;

    // Ground & Ceiling collision
    if (p.y + p.size >= GROUND_Y) {
      p.y = GROUND_Y - p.size;
      if (p.vy > 0) p.vy = 0;
      if (p.mode !== 'ball' || p.gravityDir === 1) {
        p.onGround = true;
      }
    }
    if (p.mode === 'ball' && p.y <= BALL_CEILING_Y) {
      p.y = BALL_CEILING_Y;
      if (p.vy < 0) p.vy = 0;
      if (p.gravityDir === -1) {
        p.onGround = true;
      }
    }

    // Trail
    play.trail.push({ x: p.x + 6, y: p.y + p.size / 2, alpha: 0.7 });
    if (play.trail.length > 22) play.trail.shift();
    for (const tr of play.trail) tr.alpha *= 0.9;

    // Object collisions (check nearby objects only)
    const pLeft = p.x + 4;
    const pRight = p.x + p.size - 4;
    const pTop = p.y + 3;
    const pBottom = p.y + p.size;

    const objs = lv.objects || [];
    for (let i = 0; i < objs.length; i++) {
      const o = objs[i];
      const ox = o.x * TILE;
      if (ox + TILE < p.x - 40 || ox > p.x + p.size + 40) continue;
      const oy = GROUND_Y - (o.y + 1) * TILE;

      if (o.type === 'block') {
        const curTopEdge = p.y;
        const curBottomEdge = p.y + p.size;
        if (pRight > ox + 2 && pLeft < ox + TILE - 2) {
          // Exact surface contact snap (0px deadzone) so Rolling Cat & Cube stay grounded on 100% of frames on blocks!
          if (p.vy >= 0 && prevBottom <= oy + 20 && curBottomEdge >= oy && curTopEdge < oy + TILE - 4 && (p.mode !== 'ball' || p.gravityDir === 1)) {
            p.y = oy - p.size;
            p.vy = 0;
            p.onGround = true;
          } else if (p.mode === 'ball' && p.gravityDir === -1 && p.vy <= 0 && prevY >= oy + TILE - 20 && curTopEdge <= oy + TILE && curBottomEdge > oy + 4) {
            // Land/roll cleanly on underside of block when inverted in Rolling Cat mode (never flips gravity!)
            p.y = oy + TILE;
            p.vy = 0;
            p.onGround = true;
          } else if (p.mode === 'ship' && p.vy < 0 && prevY >= oy + TILE - 12 && curTopEdge <= oy + TILE && curBottomEdge > oy + 4) {
            p.y = oy + TILE;
            p.vy = 0;
          } else if (pRight > ox + 3 && pLeft < ox + TILE - 3 && curBottomEdge > oy + 5 && curTopEdge < oy + TILE - 5) {
            killPlayer();
            return;
          }
        }
      } else if (o.type === 'spike' || o.type === 'spike_down') {
        // Forgiving GD-style inner triangle hitbox
        const sx1 = ox + 11;
        const sx2 = ox + TILE - 11;
        const sy1 = o.type === 'spike' ? oy + 14 : oy + 4;
        const sy2 = o.type === 'spike' ? oy + TILE - 2 : oy + TILE - 14;
        if (pRight > sx1 && pLeft < sx2 && pBottom > sy1 && pTop < sy2) {
          killPlayer();
          return;
        }
      } else if (o.type === 'pad' || o.type === 'pad_high') {
        if (pRight > ox + 4 && pLeft < ox + TILE - 4 && pBottom > oy + TILE - 16 && pTop < oy + TILE) {
          const padDir = p.mode === 'ball' ? -(p.gravityDir || 1) : -1;
          p.vy = padDir * (o.type === 'pad_high' ? 920 : 790);
          p.onGround = false;
          p.ballCoyoteTimer = 0;
          SFX.pad();
          spawnParticles(ox + TILE / 2, oy + TILE - 6, o.type === 'pad_high' ? '#FF7EB6' : '#FFD166', 10, 170);
        }
      } else if (o.type === 'orb') {
        const orbKey = `${i}_${o.x}_${o.y}`;
        const cx = ox + TILE / 2;
        const cy = oy + TILE / 2;
        const dist = Math.hypot((p.x + p.size / 2) - cx, (p.y + p.size / 2) - cy);
        if (dist < 34 && (play.justPressed || (play.ballFlipBufferTimer || 0) > 0 || (play.holding && !p.onGround)) && !play.usedOrbs.has(orbKey)) {
          play.usedOrbs.add(orbKey);
          if (p.mode === 'ball') {
            p.gravityDir = -(p.gravityDir || 1);
            p.vy = p.gravityDir * 520;
            play.ballFlipBufferTimer = 0;
            play.justPressed = false;
            p.ballCoyoteTimer = 0;
          } else {
            p.vy = -715;
          }
          p.onGround = false;
          SFX.orb();
          spawnParticles(cx, cy, '#5CE1E6', 12, 180);
        }
      } else if (o.type === 'portal_ship') {
        if (pRight > ox && pLeft < ox + TILE && pBottom > oy - TILE && pTop < oy + TILE) {
          if (p.mode !== 'ship') {
            p.mode = 'ship';
            p.gravityDir = 1;
            p.vy = Math.min(p.vy, 0) * 0.4;
            SFX.portal();
            spawnParticles(ox + TILE / 2, p.y + 16, '#FF7EB6', 14, 200);
          }
        }
      } else if (o.type === 'portal_ball') {
        if (pRight > ox && pLeft < ox + TILE && pBottom > oy - TILE && pTop < oy + TILE) {
          if (p.mode !== 'ball') {
            p.mode = 'ball';
            p.gravityDir = 1;
            p.vy = Math.min(p.vy, 220);
            SFX.portal();
            spawnParticles(ox + TILE / 2, p.y + 16, '#FF5A5F', 16, 220);
          }
        }
      } else if (o.type === 'portal_cube') {
        if (pRight > ox && pLeft < ox + TILE && pBottom > oy - TILE && pTop < oy + TILE) {
          if (p.mode !== 'cube') {
            p.mode = 'cube';
            p.gravityDir = 1;
            SFX.portal();
            spawnParticles(ox + TILE / 2, p.y + 16, '#43D9AD', 14, 200);
          }
        }
      } else if (o.type === 'portal_fast') {
        if (pRight > ox && pLeft < ox + TILE) {
          if (p.speedMult < 1.25) {
            p.speedMult = 1.28;
            SFX.portal();
          }
        }
      } else if (o.type === 'portal_slow') {
        if (pRight > ox && pLeft < ox + TILE) {
          if (p.speedMult > 1.05) {
            p.speedMult = 1.0;
            SFX.portal();
          }
        }
      } else if (o.type === 'coin') {
        const coinKey = `${o.x}_${o.y}`;
        if (!play.collectedCoins.has(coinKey)) {
          const dist = Math.hypot((p.x + p.size / 2) - (ox + TILE / 2), (p.y + p.size / 2) - (oy + TILE / 2));
          if (dist < 30) {
            play.collectedCoins.add(coinKey);
            SFX.coin();
            spawnParticles(ox + TILE / 2, oy + TILE / 2, '#FFD166', 14, 180);
          }
        }
      }
    }

    // Immediate zero-lag buffered flip if Rolling Cat just landed on a surface with a queued click
    if (p.mode === 'ball') {
      if (p.onGround && (play.justPressed || (play.ballFlipBufferTimer || 0) > 0)) {
        const gDir = p.gravityDir === -1 ? -1 : 1;
        p.gravityDir = -gDir;
        p.vy = p.gravityDir * 260;
        p.onGround = false;
        p.ballCoyoteTimer = 0;
        play.justPressed = false;
        play.ballFlipBufferTimer = 0;
        SFX.jump();
        const burstY = gDir === 1 ? (p.y + p.size) : p.y;
        spawnParticles(p.x + p.size / 2, burstY, '#FF5A5F', 7, 145);
      } else if (p.onGround) {
        p.ballCoyoteTimer = 0.075;
      } else {
        p.ballCoyoteTimer = Math.max(0, (p.ballCoyoteTimer || 0) - dt);
      }
    } else {
      p.ballCoyoteTimer = 0;
    }

    play.justPressed = false;
    if ((play.ballFlipBufferTimer || 0) > 0) {
      play.ballFlipBufferTimer = Math.max(0, play.ballFlipBufferTimer - dt);
    }

    // Progress %
    const pct = Math.min(100, Math.max(0, ((p.x - 2 * TILE) / Math.max(1, play.finishX - 2 * TILE)) * 100));
    play.progressPct = pct;

    if (p.x >= play.finishX) {
      handleLevelVictory();
    }
  }

  function drawGameCanvas() {
    const canvas = document.getElementById('hmj-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const lv = hmj.activeLevel;
    const play = hmj.play;
    const p = play.player;
    if (!lv || !p) return;

    const theme = THEMES[lv.theme] || THEMES.cyber;
    const camX = p.x - 190;

    // Background gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
    bgGrad.addColorStop(0, theme.bgTop);
    bgGrad.addColorStop(1, theme.bgBot);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Parallax geometric triangles in background
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.035)';
    const bgOffset = -(camX * 0.22) % 240;
    for (let bx = bgOffset - 240; bx < CANVAS_W + 240; bx += 240) {
      ctx.beginPath();
      ctx.moveTo(bx, GROUND_Y);
      ctx.lineTo(bx + 120, 120);
      ctx.lineTo(bx + 240, GROUND_Y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Scrolling subtle neon grid
    ctx.strokeStyle = theme.grid;
    ctx.lineWidth = 1;
    const gridOff = -(camX * 0.6) % TILE;
    ctx.beginPath();
    for (let gx = gridOff; gx < CANVAS_W; gx += TILE) {
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, GROUND_Y);
    }
    for (let gy = 0; gy < GROUND_Y; gy += TILE) {
      ctx.moveTo(0, gy);
      ctx.lineTo(CANVAS_W, gy);
    }
    ctx.stroke();

    // Ground floor
    ctx.fillStyle = theme.ground;
    ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y);
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.lineTo(CANVAS_W, GROUND_Y);
    ctx.stroke();

    // Ground decorative squares
    const gSqOff = -(camX % TILE);
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    for (let gx = gSqOff - TILE; gx < CANVAS_W + TILE; gx += TILE) {
      ctx.strokeRect(gx + 5, GROUND_Y + 10, TILE - 10, TILE - 10);
    }

    // Rolling Cat (Ball) Ceiling Rail when in Rolling Cat mode!
    if (p.mode === 'ball') {
      ctx.fillStyle = theme.ground;
      ctx.fillRect(0, 0, CANVAS_W, BALL_CEILING_Y);
      ctx.strokeStyle = '#FF5A5F';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, BALL_CEILING_Y);
      ctx.lineTo(CANVAS_W, BALL_CEILING_Y);
      ctx.stroke();
    }

    // Practice Checkpoints
    for (const cp of play.checkpoints) {
      const cx = cp.x - camX;
      if (cx < -40 || cx > CANVAS_W + 40) continue;
      ctx.save();
      ctx.fillStyle = '#43D9AD';
      ctx.beginPath();
      ctx.moveTo(cx + 16, cp.y + 4);
      ctx.lineTo(cx + 26, cp.y + 18);
      ctx.lineTo(cx + 16, cp.y + 32);
      ctx.lineTo(cx + 6, cp.y + 18);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Objects
    const now = performance.now() / 1000;
    for (const o of (lv.objects || [])) {
      const sx = o.x * TILE - camX;
      if (sx < -TILE * 2 || sx > CANVAS_W + TILE * 2) continue;
      const sy = GROUND_Y - (o.y + 1) * TILE;
      drawLevelObject(ctx, o, sx, sy, theme, now, play.collectedCoins);
    }

    // Finish glowing portal wall
    const finSx = play.finishX - camX;
    if (finSx > -40 && finSx < CANVAS_W + 60) {
      const grad = ctx.createLinearGradient(finSx - 12, 0, finSx + 24, 0);
      grad.addColorStop(0, 'rgba(255,209,102,0)');
      grad.addColorStop(0.5, 'rgba(255,209,102,0.75)');
      grad.addColorStop(1, 'rgba(67,217,173,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(finSx - 12, 0, 36, GROUND_Y);
    }

    // Player custom trail (Classic Spark, Rainbow, Plasma Fire, Lightning, Sakura, Stardust, Golden Fish)
    const style = getResolvedPlayerStyle(now);
    const trailId = style.trail.id;
    for (let ti = 0; ti < play.trail.length; ti++) {
      const tr = play.trail[ti];
      const tx = tr.x - camX;
      const ratio = (ti + 1) / Math.max(1, play.trail.length);
      ctx.save();
      ctx.globalAlpha = Math.max(0, tr.alpha * 0.65);

      if (trailId === 'rainbow_ribbon') {
        const hue = (now * 260 + ti * 18) % 360;
        ctx.fillStyle = `hsl(${hue}, 95%, 60%)`;
        const sz = 5 + ratio * 7;
        ctx.fillRect(tx - sz / 2, tr.y - sz / 2, sz, sz);
      } else if (trailId === 'plasma_fire') {
        const fireCols = ['#EF4444', '#F97316', '#FACC15'];
        ctx.fillStyle = fireCols[ti % fireCols.length];
        const sz = 4 + ratio * 8;
        ctx.beginPath();
        ctx.arc(tx, tr.y - (1 - ratio) * 8, sz / 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (trailId === 'hyper_lightning') {
        ctx.strokeStyle = ti % 2 === 0 ? '#5CE1E6' : '#FFFFFF';
        ctx.lineWidth = 2 + ratio * 2;
        const jit = ((ti % 2 === 0) ? -1 : 1) * (4 + (1 - ratio) * 4);
        if (ti > 0) {
          const prev = play.trail[ti - 1];
          ctx.beginPath();
          ctx.moveTo(prev.x - camX, prev.y);
          ctx.lineTo(tx, tr.y + jit);
          ctx.stroke();
        }
      } else if (trailId === 'sakura_petals') {
        ctx.fillStyle = ti % 2 === 0 ? '#FF7EB6' : '#FBCFE8';
        ctx.translate(tx, tr.y + Math.sin(now * 6 + ti) * 4);
        ctx.rotate(ti * 0.5);
        ctx.fillRect(-4, -4, 8, 8);
      } else if (trailId === 'stardust_comet') {
        ctx.fillStyle = ti % 2 === 0 ? '#C77DFF' : '#5CE1E6';
        const r = 3 + ratio * 5;
        ctx.beginPath();
        ctx.arc(tx, tr.y, r, 0, Math.PI * 2);
        ctx.fill();
      } else if (trailId === 'golden_fish') {
        ctx.fillStyle = ti % 2 === 0 ? '#FFD166' : '#FEF08A';
        const sz = 4 + ratio * 6;
        ctx.fillRect(tx - sz / 2, tr.y - sz / 2, sz, sz);
        if (ti % 5 === 0) {
          ctx.font = '11px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🐟', tx, tr.y - 6);
        }
      } else {
        ctx.fillStyle = style.bodyColor;
        const sz = 5 + ratio * 4;
        ctx.fillRect(tx - sz / 2, tr.y - sz / 2, sz, sz);
      }
      ctx.restore();
    }
    ctx.globalAlpha = 1;

    // Player Cube or Ship (with FREE Custom Color + FREE Glowing Frame!)
    if (!p.dead) {
      const px = p.x - camX + p.size / 2;
      const py = p.y + p.size / 2;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(p.rot);

      if (style.glowFrameEnabled) {
        ctx.shadowColor = style.glowColor;
        ctx.shadowBlur = 18;
      }

      if (p.mode === 'ship') {
        if (style.flyingSkin && style.flyingSkin.id === 'flying_gamer_cat') {
          drawFlyingGamerCat(ctx, style, play, now);
        } else {
          // Sleek geometric cat jet ship
          ctx.fillStyle = '#2B2540';
          ctx.strokeStyle = style.glowFrameEnabled ? style.glowColor : style.borderColor;
          ctx.lineWidth = style.glowFrameEnabled ? 3.5 : 2.5;
          ctx.beginPath();
          ctx.moveTo(-20, 10);
          ctx.lineTo(22, 4);
          ctx.lineTo(14, -8);
          ctx.lineTo(-16, -6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Mini cat cube pilot sitting on top
          ctx.fillStyle = style.bodyColor;
          ctx.fillRect(-10, -18, 18, 16);
          ctx.strokeRect(-10, -18, 18, 16);
          ctx.shadowBlur = 0;
          const pilotImg = getSkinImage(style.skin);
          if (pilotImg) {
            ctx.drawImage(pilotImg, -9, -17, 16, 14);
          } else {
            ctx.font = '13px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(style.emoji, -1, -10);
          }

          // Thruster flame
          ctx.fillStyle = play.holding ? '#FFD166' : '#FF7EB6';
          ctx.beginPath();
          ctx.moveTo(-20, 4);
          ctx.lineTo(-28 - Math.random() * 8, 7);
          ctx.lineTo(-20, 10);
          ctx.closePath();
          ctx.fill();
        }
      } else if (p.mode === 'ball') {
        // Rolling Cat (Geometry Dash-style spinning geared cat ball!)
        const r = p.size / 2;
        if (style.ballSkin && style.ballSkin.id === 'orange_smiling_cat') {
          drawOrangeSmilingRollingCat(ctx, r, style);
        } else {
          const borderCol = style.glowFrameEnabled ? style.glowColor : style.borderColor;
          const teeth = 8;

          // Rotating notched outer wheel (GD Ball silhouette)
          ctx.fillStyle = borderCol;
          ctx.beginPath();
          for (let t = 0; t < teeth * 2; t++) {
            const ang = (t * Math.PI) / teeth;
            const rad = (t % 2 === 0) ? (r + 3.2) : (r - 1.2);
            const tx = Math.cos(ang) * rad;
            const ty = Math.sin(ang) * rad;
            if (t === 0) ctx.moveTo(tx, ty);
            else ctx.lineTo(tx, ty);
          }
          ctx.closePath();
          ctx.fill();

          // Main circular cat ball body
          ctx.fillStyle = style.bodyColor;
          ctx.strokeStyle = borderCol;
          ctx.lineWidth = style.glowFrameEnabled ? 3 : 2.2;
          ctx.beginPath();
          ctx.arc(0, 0, r - 1.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          if (style.glowFrameEnabled) {
            ctx.strokeStyle = style.glowColor;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, r + 5, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Cute cat ears on the rolling ball ring
          ctx.shadowBlur = 0;
          ctx.fillStyle = style.bodyColor;
          ctx.strokeStyle = borderCol;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(-9, -9); ctx.lineTo(-11, -16); ctx.lineTo(-3, -12); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(9, -9); ctx.lineTo(11, -16); ctx.lineTo(3, -12); ctx.closePath();
          ctx.fill(); ctx.stroke();

          // Inner circular frame + equipped cat skin
          ctx.save();
          ctx.beginPath();
          ctx.arc(0, 0, r - 4, 0, Math.PI * 2);
          ctx.clip();
          const ballImg = getSkinImage(style.skin);
          if (ballImg) {
            ctx.drawImage(ballImg, -r + 3, -r + 3, (r - 3) * 2, (r - 3) * 2);
          } else {
            ctx.font = '18px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(style.emoji, 0, 1);
          }
          ctx.restore();
        }
      } else {
        // Geometric Neon Cat Cube!
        const half = p.size / 2;
        ctx.fillStyle = style.bodyColor;
        ctx.strokeStyle = style.glowFrameEnabled ? style.glowColor : style.borderColor;
        ctx.lineWidth = style.glowFrameEnabled ? 3.5 : 3;
        ctx.fillRect(-half, -half, p.size, p.size);
        ctx.strokeRect(-half, -half, p.size, p.size);

        if (style.glowFrameEnabled) {
          // Crisp extra outer glowing frame ring
          ctx.strokeStyle = style.glowColor;
          ctx.lineWidth = 2;
          ctx.strokeRect(-half - 3, -half - 3, p.size + 6, p.size + 6);
        }

        // Inner geometric frame
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(0,0,0,0.28)';
        ctx.lineWidth = 2;
        ctx.strokeRect(-half + 5, -half + 5, p.size - 10, p.size - 10);

        const cubeImg = getSkinImage(style.skin);
        if (cubeImg) {
          ctx.drawImage(cubeImg, -half + 3, -half + 3, p.size - 6, p.size - 6);
        } else {
          ctx.font = '20px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(style.emoji, 0, 1);
        }
      }
      ctx.restore();
    }

    // Particles
    for (const pt of play.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - camX - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
      ctx.restore();
    }
  }

  function drawLevelObject(ctx, o, sx, sy, theme, now, collectedCoins) {
    if (o.type === 'block') {
      ctx.fillStyle = theme.block;
      ctx.fillRect(sx, sy, TILE, TILE);
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(sx + 1, sy + 1, TILE - 2, TILE - 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.strokeRect(sx + 8, sy + 8, TILE - 16, TILE - 16);
    } else if (o.type === 'spike') {
      ctx.fillStyle = theme.spike;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(sx + 3, sy + TILE);
      ctx.lineTo(sx + TILE / 2, sy + 4);
      ctx.lineTo(sx + TILE - 3, sy + TILE);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (o.type === 'spike_down') {
      ctx.fillStyle = theme.spike;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(sx + 3, sy);
      ctx.lineTo(sx + TILE / 2, sy + TILE - 4);
      ctx.lineTo(sx + TILE - 3, sy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (o.type === 'pad' || o.type === 'pad_high') {
      const col = o.type === 'pad_high' ? '#FF7EB6' : '#FFD166';
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(sx + TILE / 2, sy + TILE, TILE * 0.42, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (o.type === 'orb') {
      const pulse = 1 + Math.sin(now * 8) * 0.1;
      const cx = sx + TILE / 2;
      const cy = sy + TILE / 2;
      ctx.strokeStyle = '#5CE1E6';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 15 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (o.type === 'portal_ship' || o.type === 'portal_cube' || o.type === 'portal_ball') {
      const col = o.type === 'portal_ship' ? '#FF7EB6' : (o.type === 'portal_ball' ? '#FF5A5F' : '#43D9AD');
      const icon = o.type === 'portal_ship' ? '🚀' : (o.type === 'portal_ball' ? '🔴' : '🟩');
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(sx + TILE / 2, sy + TILE / 2 - 12, 14, 34, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.25;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.font = '15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(icon, sx + TILE / 2, sy + TILE / 2 - 7);
      ctx.restore();
    } else if (o.type === 'portal_fast' || o.type === 'portal_slow') {
      const col = o.type === 'portal_fast' ? '#FFD166' : '#5CE1E6';
      ctx.fillStyle = col;
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(o.type === 'portal_fast' ? '⚡»' : '🐢«', sx + TILE / 2, sy + TILE / 2 + 6);
    } else if (o.type === 'coin') {
      const coinKey = `${o.x}_${o.y}`;
      if (collectedCoins && collectedCoins.has(coinKey)) return;
      const bob = Math.sin(now * 5 + o.x) * 4;
      const cx = sx + TILE / 2;
      const cy = sy + TILE / 2 + bob;
      ctx.fillStyle = '#FFD166';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#14121D';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🐾', cx, cy + 1);
    } else if (o.type === 'finish') {
      ctx.fillStyle = '#FFD166';
      ctx.font = '24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🏁', sx + TILE / 2, sy + TILE - 6);
    }
  }

  function updateHudDom() {
    const pctEl = document.getElementById('hmj-hud-pct');
    const barEl = document.getElementById('hmj-hud-bar');
    const attEl = document.getElementById('hmj-hud-att');
    const modeEl = document.getElementById('hmj-hud-mode');
    const pct = Math.floor(hmj.play.progressPct || 0);
    if (pctEl) pctEl.textContent = pct + '%';
    if (barEl) barEl.style.width = pct + '%';
    if (attEl) attEl.textContent = 'Attempt ' + hmj.play.attempts;
    if (modeEl && hmj.play.player) {
      const pm = hmj.play.player.mode;
      modeEl.textContent = pm === 'ship'
        ? '🚀 SHIP'
        : (pm === 'ball' ? (hmj.play.player.gravityDir === -1 ? '🔴 ROLLING CAT ▲' : '🔴 ROLLING CAT ▼') : '🟩 CUBE');
    }
  }

  function gameTick(ts) {
    if (!hmj.play.running) return;
    const rawDt = (ts - (hmj.play.lastTs || ts)) / 1000;
    hmj.play.lastTs = ts;
    const dt = Math.min(0.035, Math.max(0.001, rawDt));

    updatePhysics(dt);
    drawGameCanvas();
    updateHudDom();

    hmj.play.rafId = requestAnimationFrame(gameTick);
  }

  function registerJumpPress() {
    hmj.play.justPressed = true;
    hmj.play.ballFlipBufferTimer = 0.16; // 160ms GD-style click buffer for Rolling Cat & orbs
  }

  // --- GLOBAL INPUT LISTENERS (ONLY ACTIVE IN PLAY TAB) ---
  function onKeyDown(e) {
    if (!hmj.play.running || hmj.tab !== 'play') return;
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();
      if (!e.repeat) registerJumpPress();
      hmj.play.holding = true;
    } else if (e.code === 'KeyR') {
      hmj.play.attempts++;
      resetRun(hmj.play.practiceMode);
      updateHudDom();
    } else if (e.code === 'KeyZ' && hmj.play.practiceMode && hmj.play.player && !hmj.play.player.dead) {
      placePracticeCheckpoint();
    } else if (e.code === 'KeyX' && hmj.play.practiceMode && hmj.play.checkpoints.length > 0) {
      hmj.play.checkpoints.pop();
      toast('💎 Removed last checkpoint');
    } else if (e.code === 'Escape') {
      hmj.play.paused = !hmj.play.paused;
      if (hmj.play.paused) SFX.stopBeat();
      else SFX.startBeat(hmj.activeLevel && hmj.activeLevel.bpm);
    }
  }

  function onKeyUp(e) {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      hmj.play.holding = false;
    }
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('pointerup', () => { hmj.play.holding = false; });
  window.addEventListener('pointercancel', () => { hmj.play.holding = false; });
  window.addEventListener('blur', () => { hmj.play.holding = false; });

  function placePracticeCheckpoint() {
    const p = hmj.play.player;
    if (!p || p.dead) return;
    hmj.play.checkpoints.push({
      x: p.x,
      y: p.y,
      mode: p.mode,
      gravityDir: p.gravityDir === -1 ? -1 : 1,
      speedMult: p.speedMult,
      onGround: p.onGround
    });
    SFX.coin();
    toast(`💎 Practice Checkpoint #${hmj.play.checkpoints.length} placed!`);
  }

  // --- LEVEL EDITOR CANVAS ---
  function drawEditorCanvas() {
    const canvas = document.getElementById('hmj-editor-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const ed = hmj.editor;
    const theme = THEMES[ed.theme] || THEMES.cyber;
    const camX = ed.scrollX * TILE;

    const bgGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
    bgGrad.addColorStop(0, theme.bgTop);
    bgGrad.addColorStop(1, theme.bgBot);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Grid
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    const cols = Math.ceil(CANVAS_W / TILE) + 1;
    for (let c = 0; c <= cols; c++) {
      const gx = c * TILE;
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, GROUND_Y); ctx.stroke();
      // Column numbers every 5
      const worldCol = ed.scrollX + c;
      if (worldCol % 5 === 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.38)';
        ctx.font = '10px sans-serif';
        ctx.fillText(String(worldCol), gx + 4, 14);
      }
    }
    for (let gy = GROUND_Y; gy >= 0; gy -= TILE) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(CANVAS_W, gy); ctx.stroke();
    }

    // Ground
    ctx.fillStyle = theme.ground;
    ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y);
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, GROUND_Y); ctx.lineTo(CANVAS_W, GROUND_Y); ctx.stroke();

    // Start marker at x=2
    const startSx = 2 * TILE - camX;
    if (startSx >= -TILE && startSx < CANVAS_W) {
      ctx.fillStyle = 'rgba(67,217,173,0.22)';
      ctx.fillRect(startSx, GROUND_Y - TILE, TILE, TILE);
      ctx.fillStyle = '#43D9AD';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('START', startSx + TILE / 2, GROUND_Y - 16);
      ctx.textAlign = 'left';
    }

    // Objects
    const now = performance.now() / 1000;
    for (const o of ed.objects) {
      const sx = o.x * TILE - camX;
      if (sx < -TILE || sx > CANVAS_W + TILE) continue;
      const sy = GROUND_Y - (o.y + 1) * TILE;
      drawLevelObject(ctx, o, sx, sy, theme, now, null);
    }
  }

  function handleEditorCanvasClick(e) {
    const canvas = document.getElementById('hmj-editor-canvas');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    const cx = (e.clientX - rect.left) * scaleX;
    const cy = (e.clientY - rect.top) * scaleY;
    if (cy >= GROUND_Y) return;

    const col = hmj.editor.scrollX + Math.floor(cx / TILE);
    const row = Math.floor((GROUND_Y - cy) / TILE);
    if (col < 4 || row < 0 || row > 7) {
      if (col < 4) toast('🐱 Keep the starting zone (cols 0–3) clear!');
      return;
    }

    const ed = hmj.editor;
    ed.undoStack.push(JSON.parse(JSON.stringify(ed.objects)));
    if (ed.undoStack.length > 30) ed.undoStack.shift();

    const idx = ed.objects.findIndex(o => o.x === col && o.y === row);
    if (ed.tool === 'erase') {
      if (idx >= 0) ed.objects.splice(idx, 1);
    } else {
      if (ed.tool === 'finish') {
        ed.objects = ed.objects.filter(o => o.type !== 'finish');
      }
      if (idx >= 0) {
        if (ed.objects[idx].type === ed.tool) ed.objects.splice(idx, 1);
        else ed.objects[idx] = { type: ed.tool, x: col, y: row };
      } else {
        ed.objects.push({ type: ed.tool, x: col, y: row });
      }
    }
    ed.verified = false;
    drawEditorCanvas();
    const countEl = document.getElementById('hmj-ed-count');
    if (countEl) countEl.textContent = `${ed.objects.length} objects`;
  }

  // --- ACTIONS (EXPOSED VIA window.HMJ) ---
  const api = {
    setTab(tab) {
      stopEngine();
      if (tab === 'admin' && !isOwnerUser()) return;
      hmj.tab = tab;
      hmj.ratingTargetId = null;
      if (tab === 'online' || tab === 'lists') syncCloudGameData();
      if (tab === 'leaderboard') loadLeaderboardPlayers();
      if (tab === 'admin') loadAdminPlayersList();
      renderHmj();
    },

    exitGame() {
      stopEngine();
      if (typeof window.exitHyperMeowJump === 'function') {
        window.exitHyperMeowJump();
      }
    },

    toggleMute() {
      SFX.muted = !SFX.muted;
      if (SFX.muted) SFX.stopBeat();
      else if (hmj.play.running && !hmj.play.paused && !hmj.play.won) SFX.startBeat(hmj.activeLevel && hmj.activeLevel.bpm);
      renderHmj();
    },

    playMainLevel(id) {
      const lv = MAIN_LEVELS.find(l => l.id === id);
      if (lv) startLevel(lv, { type: 'main' });
    },

    playChallenge() {
      const prog = getProgress();
      if (!prog.challengeUnlocked && prog.stars < 3 && !isOwnerUser()) {
        toast('🔒 Unlock The Challenge by earning 3 ⭐ Stars OR entering the Vault Code ("hypermeow")!');
        return;
      }
      startLevel(THE_CHALLENGE_LEVEL, { type: 'challenge' });
    },

    async redeemFishCode() {
      const inp = document.getElementById('hmj-fish-code-input');
      const code = (inp ? inp.value : '').trim().toUpperCase().replace(/\s+/g, '');
      if (!code) {
        toast('😾 Please enter a Fish code first!');
        return;
      }
      if (typeof window.redeemPromoCode !== 'function') {
        toast('😾 Code redemption is only available inside CatMsg.');
        return;
      }
      const res = await window.redeemPromoCode(code);
      if (inp) inp.value = '';
      if (res && res.ok) {
        SFX.victory();
        renderHmj();
      }
    },

    async submitVaultCode() {
      const inp = document.getElementById('hmj-vault-code');
      const rawCode = (inp ? inp.value : '').trim();
      const code = rawCode.toLowerCase();
      if (code === 'hypermeow' || code === 'meowdash' || code === 'catconsole' || code === '200') {
        const prog = getProgress();
        prog.challengeUnlocked = true;
        persistHost();
        SFX.victory();
        toast('🔓⚡ The Vault Gate opens! THE CHALLENGE is now unlocked!');
        renderHmj();
      } else if (rawCode && typeof window.redeemPromoCode === 'function') {
        const res = await window.redeemPromoCode(rawCode.toUpperCase().replace(/\s+/g, ''));
        if (inp) inp.value = '';
        if (res && res.ok) {
          SFX.victory();
          renderHmj();
        } else {
          SFX.crash();
        }
      } else {
        SFX.crash();
        toast('😾 Vault Keeper Cat says: "Wrong secret word! Hint: hypermeow"');
      }
    },

    playGauntletLevel(gauntletId, stageIdx) {
      const g = GAUNTLETS.find(x => x.id === gauntletId);
      if (!g || !g.levels[stageIdx]) return;
      const prog = getProgress();
      if (stageIdx > 0 && !prog.completedLevels[g.levels[stageIdx - 1].id]) {
        toast(`🔒 Beat Stage ${stageIdx} (${g.levels[stageIdx - 1].name}) first to unlock this Gauntlet stage!`);
        return;
      }
      startLevel(g.levels[stageIdx], { type: 'gauntlet', gauntletId, stageIdx });
    },

    claimGauntletChest(gauntletId) {
      const g = GAUNTLETS.find(x => x.id === gauntletId);
      if (!g) return;
      const prog = getProgress();
      const allDone = g.levels.every(l => !!prog.completedLevels[l.id]);
      if (!allDone) {
        toast('🔒 Beat all 3 levels in this Gauntlet to open the Chest!');
        return;
      }
      if (prog.claimedGauntlets.includes(gauntletId)) {
        toast('✅ You already claimed this Gauntlet Chest!');
        return;
      }
      prog.claimedGauntlets.push(gauntletId);
      if (g.rewardSkin && !prog.unlockedSkins.includes(g.rewardSkin)) {
        prog.unlockedSkins.push(g.rewardSkin);
      }
      addFish(g.rewardFish || 25);
      persistHost();
      SFX.victory();
      toast(`🎁 Opened ${g.name} Chest! Earned ${g.rewardLabel}!`);
      renderHmj();
    },

    playStoryChapter(idx) {
      const ch = STORY_CHAPTERS[idx];
      if (!ch) return;
      const prog = getProgress();
      if (idx > 0 && !prog.storyCompletedChapters.includes(STORY_CHAPTERS[idx - 1].id)) {
        toast(`🔒 Finish Chapter ${idx} first to help Pixel repair their Gaming Console!`);
        return;
      }
      startLevel(ch.level, { type: 'story', storyIdx: idx, chapterId: ch.id });
    },

    claimStoryReward() {
      const prog = getProgress();
      const allFixed = STORY_CHAPTERS.every(ch => prog.storyCompletedChapters.includes(ch.id));
      if (!allFixed) {
        toast('🔧 Fix all 4 Gaming Console hardware parts first to claim Pixel\'s grand reward!');
        return;
      }
      if (prog.storyRewardClaimed) {
        toast('✅ You already claimed Pixel\'s Gaming Console Repair Reward!');
        return;
      }
      prog.storyRewardClaimed = true;
      if (!prog.unlockedFlyingSkins.includes('flying_gamer_cat')) {
        prog.unlockedFlyingSkins.push('flying_gamer_cat');
      }
      prog.selectedFlyingSkin = 'flying_gamer_cat';
      addFish(100);
      if (window.state && window.state.currentUser) {
        const cu = window.state.currentUser;
        if (!Array.isArray(cu.unlockedBadges)) cu.unlockedBadges = [];
        if (!cu.unlockedBadges.includes('🎮 Console Mechanic')) {
          cu.unlockedBadges.push('🎮 Console Mechanic');
        }
      }
      persistHost();
      SFX.victory();
      toast('🎮🟢 CONSOLE FIXED! Claimed +100 🐟 Fish, 🎮 Console Mechanic Badge, & 🦸🎮 Flying Gamer Cat Skin!');
      renderHmj();
    },

    // Play screen controls
    pointerDown(e) {
      if (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.preventDefault();
      }
      registerJumpPress();
      hmj.play.holding = true;
    },
    pointerUp() {
      hmj.play.holding = false;
    },
    restartRun() {
      const overlay = document.getElementById('hmj-victory-overlay');
      if (overlay) overlay.style.display = 'none';
      hmj.play.attempts++;
      resetRun(hmj.play.practiceMode);
      updateHudDom();
    },
    togglePractice() {
      hmj.play.practiceMode = !hmj.play.practiceMode;
      hmj.play.checkpoints = [];
      hmj.play.attempts = 1;
      resetRun(false);
      renderHmj();
      resetRun(false);
      hmj.play.running = true;
      hmj.play.rafId = requestAnimationFrame(gameTick);
    },
    placeCheckpoint() {
      placePracticeCheckpoint();
    },
    backFromPlay() {
      stopEngine();
      hmj.tab = hmj.returnTab || 'main';
      renderHmj();
    },

    // Online levels & Creator Rating Option
    setOnlineFilter(f) {
      hmj.onlineFilter = f;
      renderHmj();
    },
    playOnlineLevel(id) {
      const lv = hmj.communityLevels.find(l => l.id === id);
      if (lv) startLevel(lv, { type: 'online' });
    },
    likeOnlineLevel(id) {
      const lv = hmj.communityLevels.find(l => l.id === id);
      if (!lv) return;
      const prog = getProgress();
      if (prog.likedLevels.includes(id)) {
        toast('👍 You already liked this level!');
        return;
      }
      prog.likedLevels.push(id);
      lv.likes = (lv.likes || 0) + 1;
      persistHost();
      saveCloudLevels();
      toast(`👍 Liked "${lv.name}"!`);
      renderHmj();
    },
    openRatingModal(id) {
      hmj.ratingTargetId = hmj.ratingTargetId === id ? null : id;
      renderHmj();
    },
    submitCreatorRating(id) {
      const lv = hmj.communityLevels.find(l => l.id === id);
      if (!lv) return;
      const starsEl = document.getElementById('hmj-rate-stars-' + id);
      const diffEl = document.getElementById('hmj-rate-diff-' + id);
      const badgeEl = document.getElementById('hmj-rate-badge-' + id);
      const stars = Math.min(10, Math.max(1, parseInt(starsEl ? starsEl.value : '5', 10) || 5));
      const diff = diffEl ? diffEl.value : lv.difficulty;
      const badge = badgeEl ? badgeEl.value : 'featured';

      const wasRated = !!lv.rated;
      lv.stars = stars;
      lv.difficulty = diff;
      lv.rated = true;
      lv.featured = (badge === 'featured' || badge === 'epic' || badge === 'legendary');
      lv.ratingBadge = badge;
      lv.ratedBy = currentUsername();
      lv.ratingCount = (lv.ratingCount || 0) + 1;

      if (!wasRated && lv.creator === currentUsername()) {
        const prog = getProgress();
        prog.creatorPoints = (prog.creatorPoints || 0) + (badge === 'legendary' ? 3 : badge === 'epic' ? 2 : 1);
        persistHost();
      }
      hmj.ratingTargetId = null;
      saveCloudLevels();
      SFX.coin();
      toast(`⭐ Rated "${lv.name}" ${stars}★ (${getDiffInfo(diff).label}${lv.featured ? ' • ' + badge.toUpperCase() : ''})!`);
      renderHmj();
    },

    // Lists
    openList(id) {
      hmj.selectedListId = hmj.selectedListId === id ? null : id;
      renderHmj();
    },
    toggleCreateList() {
      hmj.showCreateListForm = !hmj.showCreateListForm;
      renderHmj();
    },
    likeList(id) {
      const ls = hmj.communityLists.find(x => x.id === id);
      if (!ls) return;
      const prog = getProgress();
      if (prog.likedLists.includes(id)) {
        toast('👍 You already liked this list!');
        return;
      }
      prog.likedLists.push(id);
      ls.likes = (ls.likes || 0) + 1;
      persistHost();
      saveCloudLists();
      toast(`👍 Liked list "${ls.name}"!`);
      renderHmj();
    },
    playLevelById(id) {
      const map = getAllPlayableLevelsMap();
      const lv = map[id];
      if (!lv) { toast('😾 Level not found!'); return; }
      const isOnline = hmj.communityLevels.some(x => x.id === id);
      startLevel(lv, { type: isOnline ? 'online' : 'main' });
    },
    publishNewList() {
      const nameEl = document.getElementById('hmj-list-name');
      const descEl = document.getElementById('hmj-list-desc');
      const diffEl = document.getElementById('hmj-list-diff');
      const checks = document.querySelectorAll('.hmj-list-level-chk:checked');
      const name = (nameEl ? nameEl.value : '').trim();
      const desc = (descEl ? descEl.value : '').trim() || 'Custom Hyper Meow Jump level playlist!';
      const diff = diffEl ? diffEl.value : 'normal';
      const levelIds = Array.from(checks).map(c => c.value);

      if (!name) { toast('😾 Please enter a List Name!'); return; }
      if (levelIds.length < 2) { toast('😾 Select at least 2 levels for your List!'); return; }

      const newList = {
        id: 'list_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        name,
        creator: currentUsername(),
        difficulty: diff,
        likes: 1,
        description: desc,
        levelIds
      };
      const prog = getProgress();
      prog.uploadedLists = mergeListArrays([prog.uploadedLists, [newList]]);
      hmj.communityLists = mergeListArrays([hmj.communityLists, [newList]]);
      hmj.showCreateListForm = false;
      hmj.selectedListId = newList.id;
      saveCloudLists();
      SFX.coin();
      toast(`📋 Published List "${name}" (${levelIds.length} levels) & saved to @${currentUsername()}!`);
      renderHmj();
    },

    // Editor actions
    setEditorTool(tool) {
      hmj.editor.tool = tool;
      renderHmj();
    },
    scrollEditor(delta) {
      hmj.editor.scrollX = Math.max(0, Math.min(140, hmj.editor.scrollX + delta));
      drawEditorCanvas();
      const posEl = document.getElementById('hmj-ed-scroll-lbl');
      if (posEl) posEl.textContent = `Cols ${hmj.editor.scrollX}–${hmj.editor.scrollX + 20}`;
    },
    undoEditor() {
      if (hmj.editor.undoStack.length === 0) return;
      hmj.editor.objects = hmj.editor.undoStack.pop();
      drawEditorCanvas();
    },
    clearEditor() {
      hmj.editor.undoStack.push(JSON.parse(JSON.stringify(hmj.editor.objects)));
      hmj.editor.objects = [{ type: 'finish', x: 35, y: 0 }];
      hmj.editor.verified = false;
      drawEditorCanvas();
      toast('🧹 Cleared editor grid');
    },
    syncEditorMeta() {
      const n = document.getElementById('hmj-ed-name');
      const d = document.getElementById('hmj-ed-desc');
      const t = document.getElementById('hmj-ed-theme');
      const df = document.getElementById('hmj-ed-diff');
      if (n) hmj.editor.name = n.value;
      if (d) hmj.editor.description = d.value;
      if (t) { hmj.editor.theme = t.value; drawEditorCanvas(); }
      if (df) hmj.editor.difficulty = df.value;
    },
    playtestEditor() {
      api.syncEditorMeta();
      const ed = hmj.editor;
      const testLevel = {
        id: 'editor_test_preview',
        name: ed.name.trim() || 'Untitled Level',
        creator: currentUsername(),
        difficulty: ed.difficulty,
        stars: getDiffInfo(ed.difficulty).defaultStars,
        theme: ed.theme,
        bpm: ed.bpm,
        baseSpeed: ed.baseSpeed,
        description: ed.description,
        objects: JSON.parse(JSON.stringify(ed.objects))
      };
      startLevel(testLevel, { type: 'editor' });
    },
    publishEditorLevel() {
      api.syncEditorMeta();
      const ed = hmj.editor;
      const name = (ed.name || '').trim();
      if (!name) { toast('😾 Give your level a name before publishing!'); return; }
      if (ed.objects.length < 3) { toast('😾 Place at least 3 objects before publishing!'); return; }

      const prog = getProgress();
      const myU = currentUsername();
      const now = Date.now();
      const existing = ed.editingLevelId
        ? hmj.communityLevels.find(l => l.id === ed.editingLevelId && String(l.creator || '').toLowerCase() === myU.toLowerCase())
        : null;

      const savedLv = {
        id: existing ? existing.id : ('comm_' + now + '_' + Math.random().toString(36).slice(2, 6)),
        name,
        creator: myU,
        creatorId: (window.state && window.state.currentUser && window.state.currentUser.id) || '',
        difficulty: ed.difficulty,
        stars: existing && existing.rated ? existing.stars : getDiffInfo(ed.difficulty).defaultStars,
        rated: existing ? !!existing.rated : false,
        featured: existing ? !!existing.featured : false,
        ratingBadge: existing ? (existing.ratingBadge || 'unrated') : 'unrated',
        likes: existing ? Math.max(1, existing.likes || 1) : 1,
        plays: existing ? Math.max(1, existing.plays || 1) : 1,
        theme: ed.theme,
        bpm: ed.bpm,
        baseSpeed: ed.baseSpeed,
        description: (ed.description || '').trim() || 'Created in Hyper Meow Jump Level Editor!',
        createdAt: existing ? (existing.createdAt || now) : now,
        updatedAt: now,
        verified: !!ed.verified,
        objects: JSON.parse(JSON.stringify(ed.objects))
      };

      // Save directly to this CatMsg account's uploadedLevels + global community levels + cloud
      prog.uploadedLevels = mergeLevelArrays([prog.uploadedLevels, [savedLv]]);
      hmj.communityLevels = mergeLevelArrays([hmj.communityLevels, [savedLv]]);
      ed.editingLevelId = null;
      saveCloudLevels();
      SFX.victory();
      toast(existing
        ? `💾 Updated "${name}" on your @${myU} account & Online Levels!`
        : `☁️ Published "${name}" & saved permanently to your @${myU} CatMsg account!`);
      hmj.tab = 'online';
      hmj.onlineFilter = 'mine';
      renderHmj();
    },

    editUploadedLevel(id) {
      const myU = currentUsername().toLowerCase();
      const lv = hmj.communityLevels.find(l => l.id === id) ||
        getProgress().uploadedLevels.find(l => l.id === id);
      if (!lv) return;
      if (String(lv.creator || '').toLowerCase() !== myU && !isOwnerUser()) {
        toast('😾 You can only edit your own uploaded levels!');
        return;
      }
      hmj.editor.editingLevelId = lv.id;
      hmj.editor.name = lv.name || 'My Level';
      hmj.editor.description = lv.description || '';
      hmj.editor.theme = lv.theme || 'cyber';
      hmj.editor.difficulty = lv.difficulty || 'normal';
      hmj.editor.bpm = lv.bpm || 138;
      hmj.editor.baseSpeed = lv.baseSpeed || 315;
      hmj.editor.objects = JSON.parse(JSON.stringify(lv.objects || []));
      hmj.editor.scrollX = 0;
      hmj.editor.undoStack = [];
      hmj.editor.verified = !!lv.verified;
      hmj.tab = 'editor';
      renderHmj();
      toast(`✏️ Loaded "${lv.name}" into Level Editor!`);
    },

    deleteUploadedLevel(id) {
      const myU = currentUsername().toLowerCase();
      const lv = hmj.communityLevels.find(l => l.id === id) ||
        getProgress().uploadedLevels.find(l => l.id === id);
      if (!lv) return;
      if (String(lv.creator || '').toLowerCase() !== myU && !isOwnerUser()) {
        toast('😾 You can only delete your own uploaded levels!');
        return;
      }
      const prog = getProgress();
      prog.uploadedLevels = prog.uploadedLevels.filter(l => l.id !== id);
      hmj.communityLevels = hmj.communityLevels.filter(l => l.id !== id);
      saveCloudLevels([id]);
      toast(`🗑️ Deleted "${lv.name}" from your account & Online Levels.`);
      renderHmj();
    },

    // Cat Icons, Trails, Free Color & Free Glowing Frame
    selectSkin(skinId) {
      const prog = getProgress();
      const sk = CUBE_SKINS.find(s => s.id === skinId);
      if (!sk) return;
      if (!prog.unlockedSkins.includes(skinId)) {
        if (sk.priceFish > 0) {
          if ((prog.fish || 0) < sk.priceFish) {
            toast(`🐟 Need ${sk.priceFish} Fish to unlock ${sk.name}! Beat levels, Gauntlets, or Storyline to earn Fish!`);
            return;
          }
          addFish(-sk.priceFish);
          prog.unlockedSkins.push(skinId);
          prog.selectedSkin = skinId;
          persistHost();
          SFX.victory();
          toast(`🎉 Bought & equipped ${sk.emoji} ${sk.name} for ${sk.priceFish} 🐟 Fish!`);
          renderHmj();
          return;
        }
        toast(`🔒 Unlock ${sk.name}: ${sk.unlockText}`);
        return;
      }
      prog.selectedSkin = skinId;
      persistHost();
      SFX.coin();
      renderHmj();
    },

    selectTrail(trailId) {
      const prog = getProgress();
      const tr = TRAILS.find(t => t.id === trailId);
      if (!tr) return;
      if (!prog.unlockedTrails.includes(trailId)) {
        if (tr.priceFish > 0) {
          if ((prog.fish || 0) < tr.priceFish) {
            toast(`🐟 Need ${tr.priceFish} Fish to unlock ${tr.name} Trail!`);
            return;
          }
          addFish(-tr.priceFish);
          prog.unlockedTrails.push(trailId);
          prog.selectedTrail = trailId;
          persistHost();
          SFX.victory();
          toast(`✨ Bought & equipped ${tr.icon} ${tr.name} Trail for ${tr.priceFish} 🐟 Fish!`);
          renderHmj();
          return;
        }
      }
      prog.selectedTrail = trailId;
      persistHost();
      SFX.coin();
      renderHmj();
    },

    selectFlyingSkin(flyingId) {
      const prog = getProgress();
      const fs = FLYING_SKINS.find(f => f.id === flyingId);
      if (!fs) return;
      if (!prog.unlockedFlyingSkins.includes(flyingId)) {
        toast(`🔒 Unlock ${fs.name}: ${fs.unlockText}!`);
        return;
      }
      prog.selectedFlyingSkin = flyingId;
      persistHost();
      SFX.coin();
      toast(`🚀 Equipped ${fs.name} for Flying Cat mode!`);
      renderHmj();
    },

    claimDailyQuest(questId) {
      const prog = getProgress();
      const dq = ensureDailyQuests(prog);
      const q = dq.quests.find(x => x.id === questId);
      if (!q || q.claimed || (q.progress || 0) < q.target) return;
      q.claimed = true;
      addDiamonds(q.rewardDiamonds);
      persistHost();
      SFX.victory();
      toast(`💎 Claimed +${q.rewardDiamonds} Diamond${q.rewardDiamonds > 1 ? 's' : ''} for "${q.title}"!`);
      renderHmj();
    },

    claimDailyQuestsBonus() {
      const prog = getProgress();
      const dq = ensureDailyQuests(prog);
      if (dq.bonusClaimed) return;
      const allDone = dq.quests.every(q => (q.progress || 0) >= q.target);
      if (!allDone) {
        toast('🔒 Complete all 3 Daily Quests first to claim the +5 💎 Bonus!');
        return;
      }
      dq.bonusClaimed = true;
      addDiamonds(5);
      persistHost();
      SFX.victory();
      toast('🎉💎 All Daily Quests Complete! Claimed +5 💎 Bonus Diamonds!');
      renderHmj();
    },

    claimDailyShopDiamonds() {
      const prog = getProgress();
      const today = getHmjTodayDateKey();
      if (prog.lastDailyDiamondClaimDate === today) {
        toast('✅ You already claimed today\'s +2 💎 Daily Shop Reward! Come back tomorrow!');
        return;
      }
      prog.lastDailyDiamondClaimDate = today;
      addDiamonds(2);
      persistHost();
      SFX.victory();
      toast('💎 Claimed +2 Daily Diamonds from the Fish Shop!');
      renderHmj();
    },

    claimExtremeListReward() {
      const prog = getProgress();
      const extremeList = SEED_LISTS.find(l => l.id === 'list_pro_training');
      const ids = extremeList ? (extremeList.levelIds || []) : [];
      if (!ids.length || !ids.every(lid => !!prog.completedLevels[lid])) {
        toast('🔒 Complete all levels in Meow Extreme Training first!');
        return;
      }
      if (!Array.isArray(prog.claimedLists)) prog.claimedLists = [];
      if (prog.claimedLists.includes('list_pro_training')) {
        toast('✅ You already claimed the +10 💎 Meow Extreme Training reward!');
        return;
      }
      prog.claimedLists.push('list_pro_training');
      addDiamonds(10);
      persistHost();
      SFX.victory();
      toast('🎉💎 Claimed +10 Diamonds for completing Meow Extreme Training!');
      renderHmj();
    },

    claimBasementReward() {
      const prog = getProgress();
      if (!prog.challengeCompleted || (prog.diamonds || 0) < 20) {
        toast('🔒 Beat THE CHALLENGE and collect 20 💎 Diamonds to enter Rtzcatmeow\'s Basement!');
        return;
      }
      if (!prog.unlockedSkins.includes('smiling_cat_cube')) {
        prog.unlockedSkins.push('smiling_cat_cube');
      }
      prog.basementRewardClaimed = true;
      prog.selectedSkin = 'smiling_cat_cube';
      persistHost();
      SFX.victory();
      toast('🎉😸 Claimed the exclusive Smiling Cat Cube Icon from Rtzcatmeow\'s Basement!');
      renderHmj();
    },

    buyBasementSkin(skinId) {
      const prog = getProgress();
      const sk = CUBE_SKINS.find(s => s.id === skinId);
      if (!sk) return;
      if (prog.unlockedSkins.includes(skinId)) {
        prog.selectedSkin = skinId;
        persistHost();
        SFX.coin();
        toast(`😸 Equipped ${sk.name}!`);
        renderHmj();
        return;
      }
      const cost = sk.priceDiamonds || 0;
      if ((prog.diamonds || 0) < cost) {
        toast(`😾 Need ${cost} 💎 Diamonds! (You have ${prog.diamonds || 0} 💎)`);
        return;
      }
      addDiamonds(-cost);
      prog.unlockedSkins.push(skinId);
      prog.selectedSkin = skinId;
      persistHost();
      SFX.victory();
      toast(`💎 Unlocked & equipped ${sk.name} for ${cost} 💎 Diamonds!`);
      renderHmj();
    },

    buyBasementTrail(trailId) {
      const prog = getProgress();
      const tr = TRAILS.find(t => t.id === trailId);
      if (!tr) return;
      if (prog.unlockedTrails.includes(trailId)) {
        prog.selectedTrail = trailId;
        persistHost();
        SFX.coin();
        toast(`✨ Equipped ${tr.name} trail!`);
        renderHmj();
        return;
      }
      const cost = tr.priceDiamonds || 0;
      if ((prog.diamonds || 0) < cost) {
        toast(`😾 Need ${cost} 💎 Diamonds! (You have ${prog.diamonds || 0} 💎)`);
        return;
      }
      addDiamonds(-cost);
      prog.unlockedTrails.push(trailId);
      prog.selectedTrail = trailId;
      persistHost();
      SFX.victory();
      toast(`💎 Unlocked & equipped ${tr.name} trail for ${cost} 💎 Diamonds!`);
      renderHmj();
    },

    selectBallSkin(ballId) {
      const prog = getProgress();
      const bs = BALL_SKINS.find(b => b.id === ballId);
      if (!bs) return;
      if (!prog.unlockedBallSkins.includes(ballId)) {
        toast(`🔒 Unlock ${bs.name}: ${bs.unlockText}!`);
        return;
      }
      prog.selectedBallSkin = ballId;
      persistHost();
      SFX.coin();
      toast(`🔴 Equipped ${bs.name} for Rolling Cat mode!`);
      renderHmj();
    },

    setCustomColor(hex) {
      const prog = getProgress();
      prog.customColor = String(hex || '').trim();
      persistHost();
      SFX.coin();
      renderHmj();
    },

    toggleGlowFrame() {
      const prog = getProgress();
      prog.glowFrameEnabled = !prog.glowFrameEnabled;
      persistHost();
      SFX.coin();
      toast(prog.glowFrameEnabled ? '🌟 Glowing Frame ON (Free)!' : '🌟 Glowing Frame OFF');
      renderHmj();
    },

    setGlowFrameColor(hexOrMode) {
      const prog = getProgress();
      prog.glowFrameColor = hexOrMode || 'match';
      if (!prog.glowFrameEnabled) prog.glowFrameEnabled = true;
      persistHost();
      SFX.coin();
      renderHmj();
    },

    // --- OWNER-ONLY ANTI-CHEAT ADMIN PANEL ACTIONS ---
    adminRefreshPlayers() {
      if (!isOwnerUser()) return;
      loadAdminPlayersList();
    },

    adminSelectPlayer(username) {
      if (!isOwnerUser()) return;
      hmj.admin.targetUser = String(username || '').toLowerCase().trim();
      const inp = document.getElementById('hmj-admin-target');
      if (inp) inp.value = hmj.admin.targetUser;
      renderHmj();
    },

    adminTypeTarget(val) {
      if (!isOwnerUser()) return;
      hmj.admin.targetUser = String(val || '').toLowerCase().trim();
    },

    adminSetAmount(val) {
      if (!isOwnerUser()) return;
      hmj.admin.starAmount = String(val);
      const inp = document.getElementById('hmj-admin-star-amount');
      if (inp) inp.value = hmj.admin.starAmount;
    },

    adminDecreaseStars() {
      if (!isOwnerUser()) return;
      adminModifyStars('decrease');
    },

    adminSetStars() {
      if (!isOwnerUser()) return;
      adminModifyStars('set');
    },

    setLeaderboardSort(sortBy) {
      hmj.leaderboard.sortBy = sortBy || 'stars';
      renderHmj();
    },

    refreshLeaderboard() {
      loadLeaderboardPlayers();
    },

    adminResetStars() {
      if (!isOwnerUser()) return;
      adminModifyStars('reset');
    },

    async adminGiveCurrency(currencyType, explicitAmount = null) {
      if (!isOwnerUser()) return;
      const uEl = document.getElementById('hmj-admin-target');
      const rawU = ((uEl ? uEl.value : hmj.admin.targetUser) || '').trim().toLowerCase().replace(/^@/, '').replace(/\s+/g, '_');
      if (!rawU) {
        toast('😾 Select or enter a player username first!');
        return;
      }
      const targetUsername = (rawU === 'captain_purr' || rawU === 'owner') ? 'abood' : rawU;
      const amtEl = document.getElementById(currencyType === 'diamonds' ? 'hmj-admin-give-diamonds' : 'hmj-admin-give-fish');
      const amount = explicitAmount !== null
        ? Math.max(0, parseInt(explicitAmount, 10) || 0)
        : Math.max(0, parseInt(amtEl ? amtEl.value : '10', 10) || 0);
      if (amount <= 0) {
        toast(`😾 Enter a positive amount of ${currencyType === 'diamonds' ? '💎 Diamonds' : '🐟 Fish'}!`);
        return;
      }
      const myU = currentUsername().toLowerCase();
      const nowIso = new Date().toISOString();
      const label = currencyType === 'diamonds' ? '💎 Diamonds' : '🐟 Fish';

      if (targetUsername === myU) {
        if (currencyType === 'diamonds') addDiamonds(amount);
        else addFish(amount);
        persistHost();
        const pRow = hmj.admin.players.find(p => p.username === myU);
        if (pRow) {
          if (currencyType === 'diamonds') pRow.diamonds = getProgress().diamonds;
          else pRow.fish = getProgress().fish;
        }
        SFX.victory();
        toast(`🎁 Gave yourself (@${myU}) +${amount} ${label}!`);
        renderHmj();
        return;
      }

      let accounts = {};
      try {
        if (typeof window.syncAccountsFromCloud === 'function') {
          accounts = (await window.syncAccountsFromCloud()) || {};
        }
      } catch (e) {}
      let cloudSnap = null;
      try {
        if (typeof window.fetchCloudUserSnapshot === 'function') {
          cloudSnap = await window.fetchCloudUserSnapshot(targetUsername);
        }
      } catch (e) {}
      const acc = accounts[targetUsername];
      const baseSnap = (typeof window.chooseBestSnapshot === 'function')
        ? window.chooseBestSnapshot(acc && acc.snapshot, cloudSnap)
        : (cloudSnap || (acc && acc.snapshot) || null);
      if (!acc && !baseSnap) {
        toast(`😾 Player @${targetUsername} not found!`);
        return;
      }
      const updatedSnap = baseSnap ? { ...baseSnap } : { version: 5, currentUser: { username: targetUsername, displayName: targetUsername } };
      updatedSnap.savedAt = nowIso;
      const curU = updatedSnap.currentUser || { username: targetUsername };
      const curHmj = (curU.hmjProgress && typeof curU.hmjProgress === 'object') ? { ...curU.hmjProgress } : {};
      if (currencyType === 'diamonds') {
        curHmj.diamonds = Math.max(0, (curHmj.diamonds || 0) + amount);
        curHmj.diamondsUpdatedAt = nowIso;
      } else {
        curHmj.fish = Math.max(0, (curHmj.fish || 0) + amount);
        curHmj.fishUpdatedAt = nowIso;
      }
      updatedSnap.currentUser = { ...curU, hmjProgress: curHmj };
      try { localStorage.setItem(`catmsg_saved_state_v1__${targetUsername}`, JSON.stringify(updatedSnap)); } catch (e) {}
      accounts[targetUsername] = {
        ...(acc || {}),
        username: targetUsername,
        displayName: updatedSnap.currentUser.displayName || targetUsername,
        avatarEmoji: updatedSnap.currentUser.avatarEmoji || '🐱',
        lastSavedAt: nowIso,
        snapshot: updatedSnap
      };
      try {
        if (typeof window.saveStoredAccounts === 'function') window.saveStoredAccounts(accounts);
      } catch (e) {}
      try {
        await fetch(`/api/userdata?key=${encodeURIComponent(targetUsername)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedSnap)
        });
      } catch (e) {}
      const pRow = hmj.admin.players.find(p => p.username === targetUsername);
      if (pRow) {
        pRow.diamonds = curHmj.diamonds || 0;
        pRow.fish = curHmj.fish || 0;
      }
      SFX.victory();
      toast(`🎁 Gave @${targetUsername} +${amount} ${label}!`);
      renderHmj();
    },

    adminQuickDecrease(username, amount) {
      if (!isOwnerUser()) return;
      adminModifyStars('decrease', username, amount);
    },

    adminQuickReset(username) {
      if (!isOwnerUser()) return;
      adminModifyStars('reset', username, 0);
    }
  };

  async function loadAdminPlayersList() {
    if (!isOwnerUser()) return;
    hmj.admin.loading = true;
    renderHmj();

    let accounts = {};
    try {
      if (typeof window.syncAccountsFromCloud === 'function') {
        accounts = (await window.syncAccountsFromCloud()) || {};
      } else {
        const res = await fetch('/api/userdata?key=__accounts_registry__', { cache: 'no-store' });
        const data = await res.json();
        if (data && data.found && data.snapshot && typeof data.snapshot === 'object') {
          accounts = data.snapshot;
        }
      }
    } catch (e) {}

    try {
      const localRaw = localStorage.getItem('catmsg_accounts_v2');
      if (localRaw) {
        const parsed = JSON.parse(localRaw);
        if (parsed && typeof parsed === 'object') {
          accounts = { ...parsed, ...accounts };
        }
      }
    } catch (e) {}

    const myU = currentUsername().toLowerCase().trim();
    const myProg = getProgress();
    const map = new Map();

    // Always include Owner (yourself) with live star count
    map.set(myU, {
      username: myU,
      displayName: (window.state && window.state.currentUser && window.state.currentUser.displayName) || myU,
      avatarEmoji: (window.state && window.state.currentUser && window.state.currentUser.avatarEmoji) || '🐱',
      stars: typeof myProg.stars === 'number' ? myProg.stars : 0,
      fish: typeof myProg.fish === 'number' ? myProg.fish : 0,
      creatorPoints: typeof myProg.creatorPoints === 'number' ? myProg.creatorPoints : 0,
      isSelf: true
    });

    for (const [rawKey, accObj] of Object.entries(accounts)) {
      if (!accObj || typeof accObj !== 'object') continue;
      const uKey = String(accObj.username || rawKey || '').toLowerCase().trim();
      if (!uKey || uKey === 'captain_purr' || uKey === 'savedatserver' || uKey === myU) continue;
      const snapU = (accObj.snapshot && accObj.snapshot.currentUser) || {};
      const hmjP = (snapU && snapU.hmjProgress && typeof snapU.hmjProgress === 'object') ? snapU.hmjProgress : {};
      map.set(uKey, {
        username: uKey,
        displayName: accObj.displayName || snapU.displayName || uKey,
        avatarEmoji: accObj.avatarEmoji || snapU.avatarEmoji || '🐱',
        stars: typeof hmjP.stars === 'number' ? hmjP.stars : 0,
        fish: typeof hmjP.fish === 'number' ? hmjP.fish : 0,
        creatorPoints: typeof hmjP.creatorPoints === 'number' ? hmjP.creatorPoints : 0,
        isSelf: false
      });
    }

    hmj.admin.players = Array.from(map.values()).sort((a, b) => (b.stars - a.stars) || a.username.localeCompare(b.username));
    hmj.admin.loading = false;
    if (hmj.tab === 'admin') renderHmj();
  }

  async function adminModifyStars(mode, overrideUsername = null, overrideAmount = null) {
    if (!isOwnerUser()) return;
    const uEl = document.getElementById('hmj-admin-target');
    const aEl = document.getElementById('hmj-admin-star-amount');
    const rEl = document.getElementById('hmj-admin-reason');

    const rawUser = (overrideUsername !== null ? String(overrideUsername) : (uEl ? uEl.value : hmj.admin.targetUser || ''))
      .trim().toLowerCase().replace(/^@/, '').replace(/\s+/g, '_');
    const rawAmount = overrideAmount !== null ? String(overrideAmount) : (aEl ? aEl.value : hmj.admin.starAmount || '0');
    const reason = ((rEl ? rEl.value : hmj.admin.reason) || 'Cheating / Exploiting').trim();

    if (rawUser) hmj.admin.targetUser = rawUser;
    if (overrideAmount === null && aEl) hmj.admin.starAmount = aEl.value;
    if (rEl) hmj.admin.reason = rEl.value;

    if (!rawUser) {
      toast('😾 Select or enter a player username first!');
      return;
    }

    const amount = parseInt(rawAmount, 10);
    if (mode !== 'reset' && (!Number.isFinite(amount) || amount < 0 || (mode === 'decrease' && amount <= 0))) {
      toast(mode === 'decrease' ? '😾 Enter a positive number of ⭐ Stars to decrease!' : '😾 Enter a valid non-negative ⭐ Stars count!');
      return;
    }

    const targetUsername = (rawUser === 'captain_purr' || rawUser === 'owner') ? 'abood' : rawUser;
    const myU = currentUsername().toLowerCase().trim();
    const nowIso = new Date().toISOString();

    if (targetUsername === myU) {
      const prog = getProgress();
      const prevStars = typeof prog.stars === 'number' ? prog.stars : 0;
      const nextStars = mode === 'reset'
        ? 0
        : (mode === 'set' ? Math.max(0, amount) : Math.max(0, prevStars - amount));
      prog.stars = nextStars;
      prog.starsUpdatedAt = nowIso;
      persistHost();

      const pRow = hmj.admin.players.find(p => p.username === myU);
      if (pRow) pRow.stars = nextStars;
      hmj.admin.log.unshift({
        username: myU,
        prevStars,
        nextStars,
        reason,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
      if (hmj.admin.log.length > 20) hmj.admin.log.pop();
      SFX.crash();
      toast(`🛡️ Updated your stars (@${myU}): ${prevStars} ⭐ → ${nextStars} ⭐`);
      renderHmj();
      return;
    }

    // Other registered player: load latest cloud + local snapshot, decrease/set stars with starsUpdatedAt, and persist to cloud
    let accounts = {};
    try {
      if (typeof window.syncAccountsFromCloud === 'function') {
        accounts = (await window.syncAccountsFromCloud()) || {};
      }
    } catch (e) {}

    let cloudSnap = null;
    try {
      const res = await fetch(`/api/userdata?key=${encodeURIComponent(targetUsername)}`, { cache: 'no-store' });
      const data = await res.json();
      if (data && data.found && data.snapshot && typeof data.snapshot === 'object') {
        cloudSnap = data.snapshot;
      }
    } catch (e) {}

    const acc = accounts[targetUsername];
    const targetSnap = (typeof window.chooseBestSnapshot === 'function')
      ? window.chooseBestSnapshot(acc && acc.snapshot, cloudSnap)
      : (cloudSnap || (acc && acc.snapshot) || null);

    if (!acc && !targetSnap) {
      toast(`😾 Player @${targetUsername} was not found!`);
      return;
    }

    const updatedSnap = targetSnap
      ? { ...targetSnap }
      : { version: 5, currentUser: { username: targetUsername, displayName: (acc && acc.displayName) || targetUsername, meowCoins: 250, meowBucks: 0 } };
    updatedSnap.savedAt = nowIso;
    const curU = updatedSnap.currentUser || { username: targetUsername };
    const curHmj = (curU.hmjProgress && typeof curU.hmjProgress === 'object') ? { ...curU.hmjProgress } : {};
    const prevStars = typeof curHmj.stars === 'number' ? curHmj.stars : 0;
    const nextStars = mode === 'reset'
      ? 0
      : (mode === 'set' ? Math.max(0, amount) : Math.max(0, prevStars - amount));

    curHmj.stars = nextStars;
    curHmj.starsUpdatedAt = nowIso;
    updatedSnap.currentUser = {
      ...curU,
      hmjProgress: curHmj
    };

    try {
      localStorage.setItem(`catmsg_saved_state_v1__${targetUsername}`, JSON.stringify(updatedSnap));
    } catch (e) {}

    accounts[targetUsername] = {
      ...(acc || {}),
      username: targetUsername,
      displayName: updatedSnap.currentUser.displayName || targetUsername,
      avatarEmoji: updatedSnap.currentUser.avatarEmoji || '🐱',
      lastSavedAt: nowIso,
      snapshot: updatedSnap
    };
    try {
      if (typeof window.saveStoredAccounts === 'function') {
        window.saveStoredAccounts(accounts);
      } else {
        localStorage.setItem('catmsg_accounts_v2', JSON.stringify(accounts));
      }
    } catch (e) {}

    try {
      await fetch(`/api/userdata?key=${encodeURIComponent(targetUsername)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedSnap)
      });
    } catch (e) {}

    const pRow = hmj.admin.players.find(p => p.username === targetUsername);
    if (pRow) pRow.stars = nextStars;
    else {
      hmj.admin.players.push({
        username: targetUsername,
        displayName: updatedSnap.currentUser.displayName || targetUsername,
        avatarEmoji: updatedSnap.currentUser.avatarEmoji || '🐱',
        stars: nextStars,
        fish: curHmj.fish || 0,
        creatorPoints: curHmj.creatorPoints || 0,
        isSelf: false
      });
    }
    hmj.admin.players.sort((a, b) => (b.stars - a.stars) || a.username.localeCompare(b.username));
    hmj.admin.log.unshift({
      username: targetUsername,
      prevStars,
      nextStars,
      reason,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    if (hmj.admin.log.length > 20) hmj.admin.log.pop();

    SFX.crash();
    toast(`🛡️ Punished @${targetUsername}: ${prevStars} ⭐ → ${nextStars} ⭐ (${reason})`);
    renderHmj();
  }

  window.HMJ = api;

  // --- UI RENDERER ---
  async function loadLeaderboardPlayers() {
    hmj.leaderboard.loading = true;
    if (hmj.tab === 'leaderboard') renderHmj();

    let accounts = {};
    try {
      if (typeof window.syncAccountsFromCloud === 'function') {
        accounts = (await window.syncAccountsFromCloud()) || {};
      } else if (typeof window.getStoredAccounts === 'function') {
        accounts = window.getStoredAccounts() || {};
      }
    } catch (e) {}

    const map = new Map();
    const myU = currentUsername().toLowerCase();
    const myProg = getProgress();
    const myCur = (window.state && window.state.currentUser) || {};
    map.set(myU, {
      username: myU,
      displayName: myCur.displayName || myU,
      avatarEmoji: myCur.avatarEmoji || '🐱',
      stars: myProg.stars || 0,
      diamonds: myProg.diamonds || 0,
      fish: myProg.fish || 0,
      creatorPoints: myProg.creatorPoints || 0,
      completedCount: Object.keys(myProg.completedLevels || {}).length,
      isSelf: true
    });

    for (const [rawKey, acc] of Object.entries(accounts)) {
      if (!acc || typeof acc !== 'object') continue;
      const clean = String(acc.username || rawKey || '').toLowerCase().trim();
      if (!clean || clean === 'savedatserver' || clean === 'meow_ai') continue;
      const uKey = (clean === 'captain_purr' || clean === 'owner') ? 'abood' : clean;
      if (uKey === myU) continue;
      const snapU = (acc.snapshot && acc.snapshot.currentUser) || {};
      const hmjP = (snapU && snapU.hmjProgress && typeof snapU.hmjProgress === 'object') ? snapU.hmjProgress : {};
      const entry = {
        username: uKey,
        displayName: snapU.displayName || acc.displayName || uKey,
        avatarEmoji: snapU.avatarEmoji || acc.avatarEmoji || '🐱',
        stars: typeof hmjP.stars === 'number' ? hmjP.stars : 0,
        diamonds: typeof hmjP.diamonds === 'number' ? hmjP.diamonds : 0,
        fish: typeof hmjP.fish === 'number' ? hmjP.fish : 0,
        creatorPoints: typeof hmjP.creatorPoints === 'number' ? hmjP.creatorPoints : 0,
        completedCount: Object.keys(hmjP.completedLevels || {}).length,
        isSelf: false
      };
      const prev = map.get(uKey);
      if (!prev || entry.stars > prev.stars || entry.diamonds > prev.diamonds) {
        map.set(uKey, entry);
      }
    }

    hmj.leaderboard.players = Array.from(map.values());
    hmj.leaderboard.loading = false;
    if (hmj.tab === 'leaderboard') renderHmj();
  }

  function renderLeaderboardTab() {
    const lb = hmj.leaderboard;
    const sortBy = lb.sortBy || 'stars';
    const players = (lb.players || []).slice().sort((a, b) => {
      const diff = (b[sortBy] || 0) - (a[sortBy] || 0);
      if (diff !== 0) return diff;
      const starDiff = (b.stars || 0) - (a.stars || 0);
      if (starDiff !== 0) return starDiff;
      return a.username.localeCompare(b.username);
    });
    const myIdx = players.findIndex(p => p.isSelf);
    const myRank = myIdx >= 0 ? (myIdx + 1) : '-';
    const myRow = myIdx >= 0 ? players[myIdx] : null;
    const top3 = players.slice(0, 3);
    const medals = [
      { icon: '🥇', color: '#FFD166', bg: 'linear-gradient(145deg,#2E2106,#4A350A)' },
      { icon: '🥈', color: '#E2E8F0', bg: 'linear-gradient(145deg,#1E2433,#334155)' },
      { icon: '🥉', color: '#FB923C', bg: 'linear-gradient(145deg,#2B160A,#4A2411)' }
    ];
    const sortTabs = [
      { id: 'stars',         label: '⭐ Stars' },
      { id: 'diamonds',      label: '💎 Diamonds' },
      { id: 'fish',          label: '🐟 Fish' },
      { id: 'creatorPoints', label: '🔨 Creator Points' }
    ];

    return `
      <div style="padding:18px;overflow-y:auto;flex:1;display:flex;flex-direction:column;gap:14px">
        <div class="quest-card" style="justify-content:space-between;flex-wrap:wrap;gap:12px;border-color:#FFD166;background:linear-gradient(135deg,#1E1636,#33204D)">
          <div>
            <div style="font-weight:900;font-size:20px;color:#FFD166">🏆 Hyper Meow Jump Leaderboard</div>
            <div style="font-size:12.5px;color:var(--text-secondary);margin-top:3px">
              Global player rankings across CatMsg! Climb to #1 in Stars, Diamonds, Fish, or Creator Points!
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            ${myRow ? `
              <div style="padding:8px 14px;border-radius:12px;background:rgba(255,209,102,0.14);border:1.5px solid #FFD166;text-align:center">
                <div style="font-size:10px;font-weight:900;color:#FFD166">YOUR RANK</div>
                <div style="font-size:18px;font-weight:900">#${myRank}</div>
              </div>
            ` : ''}
            <button class="btn-outline" style="padding:8px 12px;font-size:12px" onclick="HMJ.refreshLeaderboard()">🔄 Refresh</button>
          </div>
        </div>

        <!-- SORT TABS -->
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          ${sortTabs.map(st => `
            <button class="${sortBy === st.id ? 'btn-gold' : 'btn-outline'}" style="padding:6px 12px;font-size:12px;font-weight:800" onclick="HMJ.setLeaderboardSort('${st.id}')">${st.label}</button>
          `).join('')}
        </div>

        <!-- TOP 3 PODIUM -->
        ${top3.length > 0 ? `
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px">
            ${top3.map((p, i) => {
              const m = medals[i];
              return `
                <div class="quest-card" style="flex-direction:column;align-items:center;text-align:center;gap:6px;border-color:${m.color};background:${m.bg}">
                  <div style="font-size:28px">${m.icon}</div>
                  <div style="font-size:28px">${esc(p.avatarEmoji || '🐱')}</div>
                  <div style="font-weight:900;font-size:15px;color:${m.color}">@${esc(p.username)} ${p.isSelf ? '(You)' : ''}</div>
                  <div style="font-size:13px;font-weight:900;color:#FFFFFF">
                    ${sortBy === 'stars' ? `⭐ ${p.stars} Stars` : (sortBy === 'diamonds' ? `💎 ${p.diamonds} Diamonds` : (sortBy === 'fish' ? `🐟 ${p.fish} Fish` : `🔨 ${p.creatorPoints} CP`))}
                  </div>
                  <div style="font-size:11px;color:var(--text-secondary)">⭐ ${p.stars} • 💎 ${p.diamonds} • 🐟 ${p.fish} • 🔨 ${p.creatorPoints}</div>
                </div>
              `;
            }).join('')}
          </div>
        ` : ''}

        <!-- FULL RANKINGS TABLE -->
        <div class="quest-card" style="flex-direction:column;align-items:stretch;gap:8px">
          <div style="font-weight:900;font-size:14.5px">👥 Global Rankings (${players.length} Players)</div>
          ${lb.loading && players.length === 0 ? `
            <div style="font-size:12.5px;color:var(--text-muted);padding:10px 0">⏳ Loading global rankings from cloud...</div>
          ` : `
            <div style="display:flex;flex-direction:column;gap:6px">
              ${players.map((p, idx) => `
                <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;padding:9px 12px;border-radius:11px;background:${p.isSelf ? 'rgba(255,209,102,0.14)' : 'var(--rail-bg)'};border:1.5px solid ${p.isSelf ? 'rgba(255,209,102,0.65)' : 'var(--border)'}">
                  <div style="display:flex;align-items:center;gap:10px;min-width:160px">
                    <span style="font-weight:900;font-size:13px;color:${idx < 3 ? medals[idx].color : 'var(--text-muted)'};width:28px">#${idx + 1}</span>
                    <span style="font-size:20px">${esc(p.avatarEmoji || '🐱')}</span>
                    <div>
                      <div style="font-weight:900;font-size:13.5px">@${esc(p.username)} ${p.isSelf ? `<span class="badge-tag" style="color:var(--gold);border-color:rgba(255,209,102,0.55);font-size:10px">You</span>` : ''}</div>
                      <div style="font-size:11px;color:var(--text-muted)">${p.completedCount} levels beaten</div>
                    </div>
                  </div>
                  <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:12px;font-weight:800">
                    <span style="color:#FFD166">⭐ ${p.stars}</span>
                    <span style="color:#7DD3FC">💎 ${p.diamonds}</span>
                    <span style="color:#5CE1E6">🐟 ${p.fish}</span>
                    <span style="color:#C4B5FD">🔨 ${p.creatorPoints}</span>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    `;
  }

  function renderTopHeader() {
    const prog = getProgress();
    const tabs = [
      { id: 'main',      label: '▶ Main Levels' },
      { id: 'daily',     label: '💎 Daily Quests' },
      { id: 'story',     label: '🎮 Console Story' },
      { id: 'gauntlets', label: '🛡️ Gauntlets' },
      { id: 'challenge', label: '⚡ The Challenge' },
      { id: 'basement',  label: "🚪 Rtzcatmeow's Basement" },
      { id: 'online',    label: '🌐 Online & Rate' },
      { id: 'lists',       label: '📋 Lists' },
      { id: 'leaderboard', label: '🏆 Leaderboard' },
      { id: 'editor',      label: '🛠️ Level Editor' },
      { id: 'skins',     label: '🐱 Icons & Fish Shop' }
    ];
    if (isOwnerUser()) {
      tabs.push({ id: 'admin', label: '🛡️ Admin Panel', isAdmin: true });
    }

    return `
      <div class="top-bar" style="flex-wrap:wrap;height:auto;padding:10px 14px;gap:8px;background:linear-gradient(90deg,#18142A,#241B42)">
        <div style="display:flex;align-items:center;gap:10px">
          <div style="width:36px;height:36px;border-radius:11px;background:linear-gradient(135deg,#FF9F68,#FFD166);display:flex;align-items:center;justify-content:center;font-size:21px;box-shadow:0 4px 12px rgba(255,159,104,0.35)">🐱</div>
          <div>
            <div style="font-weight:900;font-size:15.5px;letter-spacing:0.3px">Hyper Meow Jump</div>
            <div style="font-size:11px;color:var(--text-secondary)">⭐ ${prog.stars} Stars • 🔨 ${prog.creatorPoints} CP • <strong style="color:#5CE1E6">🐟 ${prog.fish || 0} Fish</strong> • <strong style="color:#38BDF8">💎 ${prog.diamonds || 0} Diamonds</strong></div>
          </div>
        </div>
        <div style="flex:1"></div>
        <button class="btn-outline" style="padding:5px 10px;font-size:12px" onclick="HMJ.toggleMute()">${SFX.muted ? '🔇 Muted' : '🔊 Sound On'}</button>
        <button class="btn-outline" style="color:var(--coral);border-color:rgba(255,107,107,0.45);padding:5px 10px;font-size:12px" onclick="HMJ.exitGame()">✕ Exit Game</button>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;padding:8px 14px;background:var(--sidebar-bg);border-bottom:1px solid var(--border)">
        ${tabs.map(t => `
          <button class="${hmj.tab === t.id ? 'btn-primary' : 'btn-outline'}" style="padding:6px 11px;font-size:12px;${t.isAdmin ? (hmj.tab === t.id ? 'background:linear-gradient(135deg,#EF4444,#F59E0B);border-color:#EF4444;color:#FFFFFF' : 'color:#FF6B6B;border-color:rgba(255,107,107,0.55)') : ''}" onclick="HMJ.setTab('${t.id}')">${t.label}</button>
        `).join('')}
      </div>
    `;
  }

  function renderDailyQuestsTab() {
    const prog = getProgress();
    const dq = ensureDailyQuests(prog);
    const allDone = dq.quests.every(q => (q.progress || 0) >= q.target);
    const rarityMeta = {
      easy:   { label: 'EASY',   color: '#43D9AD', bg: 'rgba(67,217,173,0.14)' },
      normal: { label: 'NORMAL', color: '#38BDF8', bg: 'rgba(56,189,248,0.14)' },
      hard:   { label: 'HARD',   color: '#F472B6', bg: 'rgba(244,114,182,0.14)' }
    };

    return `
      <div style="padding:18px;overflow-y:auto;flex:1;display:flex;flex-direction:column;gap:14px">
        <div class="quest-card" style="justify-content:space-between;flex-wrap:wrap;gap:12px;border-color:#38BDF8;background:linear-gradient(135deg,#0B1A33,#1B143D)">
          <div>
            <div style="font-weight:900;font-size:19px;color:#7DD3FC">💎 Daily Quests (${dq.dateKey})</div>
            <div style="font-size:12.5px;color:var(--text-secondary);margin-top:3px">
              3 random quests every day — <strong>1 Easy (+1 💎)</strong>, <strong>1 Normal (+2 💎)</strong>, and <strong>1 Hard (+3 💎)</strong>, plus a <strong>+5 💎 Bonus</strong> for completing all 3!
            </div>
          </div>
          <div style="padding:10px 16px;border-radius:14px;background:rgba(56,189,248,0.14);border:2px solid #38BDF8;text-align:center">
            <div style="font-size:10px;font-weight:900;color:#7DD3FC;letter-spacing:0.8px">YOUR DIAMONDS</div>
            <div style="font-size:21px;font-weight:900">💎 ${prog.diamonds || 0}</div>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:10px">
          ${dq.quests.map(q => {
            const rm = rarityMeta[q.rarity] || rarityMeta.easy;
            const cur = Math.min(q.target, q.progress || 0);
            const pct = Math.min(100, Math.round((cur / Math.max(1, q.target)) * 100));
            const done = cur >= q.target;
            return `
              <div class="quest-card" style="justify-content:space-between;flex-wrap:wrap;gap:12px;border-color:${q.claimed ? '#43D9AD' : rm.color}">
                <div style="flex:1;min-width:220px">
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                    <span class="badge-tag" style="color:${rm.color};border-color:${rm.color};background:${rm.bg};font-weight:900;font-size:10.5px">${rm.label}</span>
                    <span style="font-weight:900;font-size:15px">${esc(q.title)}</span>
                    <span class="badge-tag" style="color:#7DD3FC;border-color:rgba(56,189,248,0.6);font-weight:900">+${q.rewardDiamonds} 💎</span>
                  </div>
                  <div style="font-size:12px;color:var(--text-secondary);margin-top:4px">${esc(q.desc)}</div>
                  <div style="margin-top:8px;display:flex;align-items:center;gap:8px">
                    <div style="flex:1;height:8px;background:rgba(0,0,0,0.45);border-radius:999px;overflow:hidden">
                      <div style="height:100%;width:${pct}%;background:${rm.color}"></div>
                    </div>
                    <span style="font-size:11.5px;font-weight:800;color:${rm.color}">${cur}/${q.target}</span>
                  </div>
                </div>
                <button class="${q.claimed ? 'btn-outline' : (done ? 'btn-gold' : 'btn-outline')}" style="min-width:130px;justify-content:center" onclick="HMJ.claimDailyQuest('${q.id}')" ${!done || q.claimed ? 'disabled' : ''}>
                  ${q.claimed ? '✅ Claimed' : (done ? `💎 Claim +${q.rewardDiamonds}` : 'In Progress')}
                </button>
              </div>
            `;
          }).join('')}
        </div>

        <div class="quest-card" style="justify-content:space-between;flex-wrap:wrap;gap:12px;border-color:#FFD166;background:linear-gradient(135deg,rgba(255,209,102,0.16),rgba(56,189,248,0.14))">
          <div>
            <div style="font-weight:900;font-size:16px;color:#FFD166">🎁 All 3 Daily Quests Completion Bonus</div>
            <div style="font-size:12px;color:var(--text-secondary);margin-top:3px">Finish all 3 quests today (Easy, Normal, and Hard) to claim <strong>+5 💎 Bonus Diamonds</strong>!</div>
          </div>
          <button class="${dq.bonusClaimed ? 'btn-outline' : (allDone ? 'btn-gold' : 'btn-outline')}" style="padding:9px 16px;font-weight:900" onclick="HMJ.claimDailyQuestsBonus()" ${!allDone || dq.bonusClaimed ? 'disabled' : ''}>
            ${dq.bonusClaimed ? '✅ +5 💎 Claimed Today' : (allDone ? '🎁 Claim +5 💎 Bonus' : '🔒 Complete All 3 Quests')}
          </button>
        </div>
      </div>
    `;
  }

  function renderBasementTab() {
    const prog = getProgress();
    const hasChallenge = !!prog.challengeCompleted;
    const hasDiamonds = (prog.diamonds || 0) >= 20;
    const canEnter = hasChallenge && hasDiamonds;

    if (!canEnter) {
      return `
        <div style="padding:24px;overflow-y:auto;flex:1;display:flex;align-items:center;justify-content:center">
          <div class="quest-card" style="max-width:560px;width:100%;flex-direction:column;align-items:center;text-align:center;gap:14px;padding:24px;border-color:#A855F7;background:linear-gradient(145deg,#120A24,#24103B)">
            <div style="font-size:52px">🚪🔒</div>
            <div style="font-weight:900;font-size:22px;color:#E9D5FF">Rtzcatmeow's Basement</div>
            <div style="font-size:13px;color:var(--text-secondary);line-height:1.5">
              A secret underground vault hiding an exclusive <strong>😸 Smiling Cat Cube Icon</strong> and rare <strong>💎 Basement Shops</strong>! Only elite players may enter:
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;width:100%;text-align:start">
              <div style="padding:10px 14px;border-radius:12px;background:rgba(0,0,0,0.35);border:1.5px solid ${hasChallenge ? '#43D9AD' : 'rgba(255,107,107,0.55)'};display:flex;justify-content:space-between;align-items:center">
                <span style="font-weight:800;font-size:13px">⚡ Complete THE CHALLENGE</span>
                <span style="font-weight:900;color:${hasChallenge ? '#43D9AD' : '#FF6B6B'}">${hasChallenge ? '✅ Completed' : '🔒 Locked'}</span>
              </div>
              <div style="padding:10px 14px;border-radius:12px;background:rgba(0,0,0,0.35);border:1.5px solid ${hasDiamonds ? '#43D9AD' : 'rgba(56,189,248,0.55)'};display:flex;justify-content:space-between;align-items:center">
                <span style="font-weight:800;font-size:13px">💎 Collect 20 Diamonds</span>
                <span style="font-weight:900;color:${hasDiamonds ? '#43D9AD' : '#7DD3FC'}">${prog.diamonds || 0} / 20 💎</span>
              </div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:4px">
              ${!hasChallenge ? `<button class="btn-primary" onclick="HMJ.setTab('challenge')">⚡ Go to The Challenge</button>` : ''}
              ${!hasDiamonds ? `<button class="btn-gold" onclick="HMJ.setTab('daily')">💎 Earn Diamonds in Daily Quests</button>` : ''}
            </div>
          </div>
        </div>
      `;
    }

    const rewardOwned = prog.unlockedSkins.includes('smiling_cat_cube');
    const rewardEquipped = prog.selectedSkin === 'smiling_cat_cube';
    const basementSkins = CUBE_SKINS.filter(s => s.basementShop);
    const basementTrails = TRAILS.filter(t => t.basementShop);

    return `
      <div style="padding:18px;overflow-y:auto;flex:1;display:flex;flex-direction:column;gap:18px">
        <div class="quest-card" style="justify-content:space-between;flex-wrap:wrap;gap:12px;border-color:#A855F7;background:linear-gradient(135deg,#120A24,#2B124C)">
          <div>
            <div style="font-weight:900;font-size:20px;color:#E9D5FF">🚪✨ Welcome to Rtzcatmeow's Basement!</div>
            <div style="font-size:12.5px;color:var(--text-secondary);margin-top:3px">You conquered THE CHALLENGE and gathered 20+ 💎 Diamonds! Claim your exclusive reward and browse the secret Basement Shops!</div>
          </div>
          <div style="padding:10px 16px;border-radius:14px;background:rgba(56,189,248,0.14);border:2px solid #38BDF8;text-align:center">
            <div style="font-size:10px;font-weight:900;color:#7DD3FC;letter-spacing:0.8px">YOUR DIAMONDS</div>
            <div style="font-size:21px;font-weight:900">💎 ${prog.diamonds || 0}</div>
          </div>
        </div>

        <!-- EXCLUSIVE BASEMENT REWARD: SMILING CAT CUBE ICON -->
        <div class="quest-card" style="justify-content:space-between;flex-wrap:wrap;gap:14px;border-color:#FFD166;background:linear-gradient(135deg,rgba(255,209,102,0.18),rgba(168,85,247,0.16))">
          <div style="display:flex;align-items:center;gap:14px">
            <div style="width:62px;height:62px;border-radius:12px;background:#FFD166;border:3px solid #FFFFFF;display:flex;align-items:center;justify-content:center;font-size:34px;overflow:hidden;box-shadow:0 0 18px rgba(255,209,102,0.55)"><img src="/skin_smiling_cat.png" alt="Smiling Cat" style="width:100%;height:100%;object-fit:cover;display:block" /></div>
            <div>
              <div style="font-weight:900;font-size:16.5px;color:#FFD166">🎁 Exclusive Basement Reward: Smiling Cat Cube Icon</div>
              <div style="font-size:12px;color:var(--text-secondary);margin-top:3px">An exclusive cheerful Smiling Cat icon for the Cube gamemode — waiting right here for Basement explorers!</div>
            </div>
          </div>
          <button class="${rewardEquipped ? 'btn-outline' : 'btn-gold'}" style="padding:10px 18px;font-weight:900" onclick="HMJ.claimBasementReward()">
            ${rewardEquipped ? '✨ Equipped' : (rewardOwned ? '😸 Equip Smiling Cat' : '🎁 Claim Free Reward!')}
          </button>
        </div>

        <!-- BASEMENT SHOPS: EXCLUSIVE DIAMOND SKINS & TRAILS -->
        <div>
          <div style="font-weight:900;font-size:16px;color:#E9D5FF;margin-bottom:10px">🛍️ Basement Icon Shop (Spend 💎 Diamonds)</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px">
            ${basementSkins.map(sk => {
              const owned = prog.unlockedSkins.includes(sk.id);
              const eq = prog.selectedSkin === sk.id;
              return `
                <div class="quest-card" style="flex-direction:column;align-items:center;text-align:center;gap:9px;border-color:${eq ? '#43D9AD' : '#A855F7'}">
                  <div style="width:56px;height:56px;border-radius:10px;background:${sk.body};border:3px solid ${sk.border};display:flex;align-items:center;justify-content:center;font-size:29px;box-shadow:0 0 14px ${sk.trail}77">${sk.emoji}</div>
                  <div>
                    <div style="font-weight:900;font-size:14.5px">${esc(sk.name)}</div>
                    <div style="font-size:11.5px;color:var(--text-secondary);margin-top:2px">${owned ? '✅ Owned' : `💎 ${sk.priceDiamonds} Diamonds`}</div>
                  </div>
                  <button class="${eq ? 'btn-gold' : 'btn-primary'}" style="width:100%;justify-content:center;padding:7px;font-size:12px" onclick="HMJ.buyBasementSkin('${sk.id}')">
                    ${eq ? '✨ Equipped' : (owned ? 'Equip Icon' : `💎 Buy (${sk.priceDiamonds})`)}
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div>
          <div style="font-weight:900;font-size:16px;color:#7DD3FC;margin-bottom:10px">✨ Basement Trail Shop (Spend 💎 Diamonds)</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px">
            ${basementTrails.map(tr => {
              const owned = prog.unlockedTrails.includes(tr.id);
              const eq = prog.selectedTrail === tr.id;
              return `
                <div class="quest-card" style="flex-direction:column;align-items:stretch;gap:9px;border-color:${eq ? '#43D9AD' : '#38BDF8'}">
                  <div style="font-weight:900;font-size:14.5px">${tr.icon} ${esc(tr.name)}</div>
                  <div style="height:10px;border-radius:999px;background:${tr.preview}"></div>
                  <div style="font-size:11.5px;color:var(--text-secondary)">${esc(tr.desc)}</div>
                  <button class="${eq ? 'btn-gold' : 'btn-primary'}" style="width:100%;justify-content:center;padding:7px;font-size:12px" onclick="HMJ.buyBasementTrail('${tr.id}')">
                    ${eq ? '✨ Equipped' : (owned ? 'Equip Trail' : `💎 Buy (${tr.priceDiamonds})`)}
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function renderMainLevelsTab() {
    const prog = getProgress();
    return `
      <div style="padding:18px;overflow-y:auto;flex:1">
        <div style="margin-bottom:14px">
          <div style="font-size:19px;font-weight:900">🐱 Main Levels</div>
          <div style="font-size:12.5px;color:var(--text-secondary);margin-top:3px">Jump, flip, and fly to the beat! Beat levels in Normal Mode to earn ⭐ Stars & 🐟 Fish to unlock Cat Icons & Trails!</div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:14px">
          ${MAIN_LEVELS.map((lv, idx) => {
            const diff = getDiffInfo(lv.difficulty);
            const th = THEMES[lv.theme] || THEMES.cyber;
            const best = prog.bestPercent[lv.id] || 0;
            const done = !!prog.completedLevels[lv.id];
            const coins = prog.secretCoins[lv.id] || 0;
            return `
              <div class="quest-card" style="flex-direction:column;align-items:stretch;gap:10px;border-color:${th.accent};background:linear-gradient(145deg,${th.bgTop},${th.bgBot})">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                  <div style="display:flex;align-items:center;gap:10px">
                    <div style="width:42px;height:42px;border-radius:12px;background:rgba(0,0,0,0.35);border:2px solid ${diff.color};display:flex;align-items:center;justify-content:center;font-size:22px">${diff.emoji}</div>
                    <div>
                      <div style="font-weight:900;font-size:15.5px">${idx + 1}. ${esc(lv.name)} ${done ? '✅' : ''}</div>
                      <div style="font-size:11.5px;color:${diff.color};font-weight:800">${diff.label} • ⭐ ${lv.stars} • +${lv.rewardFish} 🐟</div>
                    </div>
                  </div>
                  <div style="font-size:12px;font-weight:800;color:var(--gold)">🐾 ${coins}/3</div>
                </div>
                <div style="font-size:12px;color:var(--text-secondary);line-height:1.4">${esc(lv.description)}</div>
                <div>
                  <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:800;margin-bottom:4px">
                    <span>Normal Progress</span><span>${best}%</span>
                  </div>
                  <div style="height:8px;background:rgba(0,0,0,0.45);border-radius:999px;overflow:hidden">
                    <div style="height:100%;width:${best}%;background:linear-gradient(90deg,${th.accent},#FFD166)"></div>
                  </div>
                </div>
                <button class="btn-primary" style="justify-content:center;width:100%" onclick="HMJ.playMainLevel('${lv.id}')">▶ Play ${esc(lv.name)}</button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderStoryTab() {
    const prog = getProgress();
    const fixedCount = STORY_CHAPTERS.filter(c => prog.storyCompletedChapters.includes(c.id)).length;
    const allFixed = fixedCount === STORY_CHAPTERS.length;

    return `
      <div style="padding:18px;overflow-y:auto;flex:1">
        <div class="quest-card" style="flex-direction:column;align-items:stretch;gap:12px;border-color:${allFixed ? '#10B981' : '#FF6B6B'};background:linear-gradient(135deg,#121024,${allFixed ? '#0B3A2A' : '#2E1122'})">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px">
            <div style="display:flex;align-items:center;gap:14px">
              <div style="width:62px;height:62px;border-radius:18px;background:linear-gradient(135deg,#10B981,#059669);display:flex;align-items:center;justify-content:center;font-size:34px;box-shadow:0 0 20px ${allFixed ? 'rgba(16,185,129,0.65)' : 'rgba(255,107,107,0.45)'}">
                ${allFixed ? '😸' : '😿'}
              </div>
              <div>
                <div style="font-weight:900;font-size:18px">🎮 Gaming Cat Storyline: Fix Pixel's Gaming Console!</div>
                <div style="font-size:12.5px;color:var(--text-secondary);margin-top:3px">
                  Pixel the Gaming Cat's <strong>Gaming Console</strong> broke right before their big match! Complete all 4 hardware repair runs to restore it and win the grand reward!
                </div>
              </div>
            </div>
            <div style="text-align:center;background:rgba(0,0,0,0.45);padding:10px 16px;border-radius:14px;border:2px solid ${allFixed ? '#10B981' : '#FF5A5F'}">
              <div style="font-size:11px;font-weight:900;letter-spacing:1px;color:${allFixed ? '#34D399' : '#FF6B6B'}">CONSOLE STATUS</div>
              <div style="font-size:20px;font-weight:900;margin-top:2px">${allFixed ? '🟢 ONLINE!' : `🔴 ${fixedCount}/4 FIXED`}</div>
            </div>
          </div>

          <!-- Gaming Console Visual Hardware Grid -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px">
            ${STORY_CHAPTERS.map(ch => {
              const fixed = prog.storyCompletedChapters.includes(ch.id);
              return `
                <div style="padding:10px;border-radius:12px;background:rgba(0,0,0,0.35);border:1.5px solid ${fixed ? '#10B981' : 'rgba(255,255,255,0.12)'};text-align:center">
                  <div style="font-size:22px">${ch.partIcon}</div>
                  <div style="font-weight:800;font-size:12px;margin-top:4px">${esc(ch.partName)}</div>
                  <div style="font-size:11px;font-weight:900;margin-top:2px;color:${fixed ? '#34D399' : '#FF6B6B'}">${fixed ? '🟢 INSTALLED' : '🔴 BROKEN'}</div>
                </div>
              `;
            }).join('')}
          </div>

          <!-- Grand Reward Box -->
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;padding:12px;border-radius:12px;background:rgba(16,185,129,0.12);border:1.5px dashed #10B981">
            <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
              <div style="padding:4px 8px;border-radius:12px;background:rgba(0,0,0,0.35);border:1px solid #10B981">
                ${renderFlyingGamerCatSvg('#10B981', '#34D399', true)}
              </div>
              <div>
                <div style="font-weight:900;font-size:13.5px;color:#34D399">🎁 Grand Storyline Reward</div>
                <div style="font-size:12px;color:var(--text-secondary)">+100 🐟 Fish + Exclusive <strong>🎮 Console Mechanic</strong> CatMsg Badge + Exclusive <strong>🦸🎮 Flying Gamer Cat</strong> Skin (Flying Cat Mode)!</div>
              </div>
            </div>
            ${prog.storyRewardClaimed
              ? `<span class="badge-tag" style="color:#34D399;border-color:#10B981">✅ REWARD CLAIMED</span>`
              : `<button class="btn-gold" onclick="HMJ.claimStoryReward()" ${allFixed ? '' : 'style="opacity:0.6"'}>${allFixed ? '🎁 Claim Console Reward!' : `🔒 Fix ${4 - fixedCount} More Part(s)`}</button>`}
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(310px,1fr));gap:12px;margin-top:14px">
          ${STORY_CHAPTERS.map((ch, idx) => {
            const done = prog.storyCompletedChapters.includes(ch.id);
            const unlocked = idx === 0 || prog.storyCompletedChapters.includes(STORY_CHAPTERS[idx - 1].id);
            const diff = getDiffInfo(ch.level.difficulty);
            return `
              <div class="quest-card" style="flex-direction:column;align-items:stretch;gap:8px;opacity:${unlocked ? 1 : 0.6};border-color:${done ? '#10B981' : 'var(--border)'}">
                <div style="display:flex;align-items:center;justify-content:space-between">
                  <span style="font-weight:900;font-size:14.5px">${ch.partIcon} ${esc(ch.title)}</span>
                  <span class="badge-tag" style="color:${done ? '#34D399' : diff.color};border-color:${done ? '#10B981' : diff.color}">${done ? '✅ Fixed' : diff.label}</span>
                </div>
                <div style="font-size:12px;font-style:italic;color:var(--text-secondary);background:rgba(0,0,0,0.28);padding:9px 11px;border-radius:10px;line-height:1.45">
                  🐱 Pixel: ${esc(done ? ch.afterDialogue : ch.dialogue)}
                </div>
                <button class="${unlocked ? 'btn-primary' : 'btn-outline'}" style="justify-content:center;width:100%" onclick="HMJ.playStoryChapter(${idx})">
                  ${unlocked ? (done ? '🔁 Replay Repair Run' : `▶ Play ${esc(ch.level.name)}`) : `🔒 Complete Chapter ${idx} First`}
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderGauntletsTab() {
    const prog = getProgress();
    return `
      <div style="padding:18px;overflow-y:auto;flex:1">
        <div style="margin-bottom:14px">
          <div style="font-size:19px;font-weight:900">🛡️ Gauntlets</div>
          <div style="font-size:12.5px;color:var(--text-secondary);margin-top:3px">Conquer 3 chained stages in order to unlock each Gauntlet Chest and earn 🐟 Fish + exclusive Cat Icons!</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:14px">
          ${GAUNTLETS.map(g => {
            const doneCount = g.levels.filter(l => !!prog.completedLevels[l.id]).length;
            const allDone = doneCount === g.levels.length;
            const claimed = prog.claimedGauntlets.includes(g.id);
            return `
              <div class="quest-card" style="flex-direction:column;align-items:stretch;gap:12px;border-color:${g.color}">
                <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">
                  <div style="display:flex;align-items:center;gap:10px">
                    <span style="font-size:28px">${g.icon}</span>
                    <div>
                      <div style="font-weight:900;font-size:16px;color:${g.color}">${esc(g.name)}</div>
                      <div style="font-size:12px;color:var(--text-secondary)">Progress: ${doneCount}/${g.levels.length} • Chest Reward: ${esc(g.rewardLabel)}</div>
                    </div>
                  </div>
                  ${claimed
                    ? `<span class="badge-tag" style="color:var(--mint);border-color:var(--mint)">✅ Chest Opened</span>`
                    : `<button class="btn-gold" onclick="HMJ.claimGauntletChest('${g.id}')" ${allDone ? '' : 'style="opacity:0.55"'}>${allDone ? '🎁 Open Gauntlet Chest!' : `🔒 ${doneCount}/3 Done`}</button>`}
                </div>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px">
                  ${g.levels.map((lv, idx) => {
                    const done = !!prog.completedLevels[lv.id];
                    const unlocked = idx === 0 || !!prog.completedLevels[g.levels[idx - 1].id];
                    const diff = getDiffInfo(lv.difficulty);
                    return `
                      <div style="padding:11px;border-radius:12px;background:rgba(0,0,0,0.3);border:1.5px solid ${done ? '#43D9AD' : (unlocked ? g.color : 'var(--border)')};opacity:${unlocked ? 1 : 0.55}">
                        <div style="font-weight:800;font-size:13.5px">Stage ${idx + 1}: ${esc(lv.name)} ${done ? '✅' : ''}</div>
                        <div style="font-size:11px;color:${diff.color};margin:3px 0 8px">${diff.emoji} ${diff.label} • ⭐ ${lv.stars} • Best ${prog.bestPercent[lv.id] || 0}%</div>
                        <button class="${unlocked ? 'btn-primary' : 'btn-outline'}" style="width:100%;justify-content:center;padding:6px;font-size:12px" onclick="HMJ.playGauntletLevel('${g.id}', ${idx})">
                          ${unlocked ? '▶ Play Stage' : '🔒 Locked'}
                        </button>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderChallengeTab() {
    const prog = getProgress();
    const unlocked = prog.challengeUnlocked || prog.stars >= 3 || isOwnerUser();
    const done = !!prog.completedLevels[THE_CHALLENGE_LEVEL.id];
    const best = prog.bestPercent[THE_CHALLENGE_LEVEL.id] || 0;

    return `
      <div style="padding:20px;overflow-y:auto;flex:1;display:flex;align-items:center;justify-content:center">
        <div class="quest-card" style="max-width:600px;width:100%;flex-direction:column;align-items:stretch;gap:14px;border-color:#FF5A5F;background:linear-gradient(155deg,#1F060D,#3D0A1B);padding:22px">
          <div style="text-align:center">
            <div style="font-size:48px">⚡🙀</div>
            <div style="font-weight:900;font-size:24px;color:#FFD166;letter-spacing:1px;margin-top:4px">THE CHALLENGE</div>
            <div style="font-size:13px;color:var(--text-secondary);margin-top:4px">
              Guarded by the <strong>Vault Keeper Cat</strong>! A high-speed secret test of pure jumping & Ship skill.
            </div>
          </div>

          <div style="background:rgba(0,0,0,0.42);padding:12px 14px;border-radius:12px;border:1px solid rgba(255,209,102,0.3);font-size:12.5px;line-height:1.5;font-style:italic">
            🐱 Vault Keeper: ${unlocked
              ? '"Impressive... you opened the Gate! Prove your paws in THE CHALLENGE for +10 ⭐ Stars & +30 🐟 Fish!"'
              : '"Halt! Earn 3 ⭐ Stars from any levels — OR whisper my secret code below to open the Vault Gate! (Hint: hypermeow)"'}
          </div>

          ${!unlocked ? `
            <div style="display:flex;gap:8px">
              <input id="hmj-vault-code" class="composer-input" style="flex:1" placeholder="Enter Vault secret code (hint: hypermeow)..." onkeydown="if(event.key==='Enter'){HMJ.submitVaultCode()}" />
              <button class="btn-gold" onclick="HMJ.submitVaultCode()">🔓 Unlock</button>
            </div>
          ` : `
            <div>
              <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:800;margin-bottom:4px">
                <span>${done ? '🏆 COMPLETED!' : 'Best Progress'}</span><span>${best}%</span>
              </div>
              <div style="height:10px;background:rgba(0,0,0,0.5);border-radius:999px;overflow:hidden">
                <div style="height:100%;width:${best}%;background:linear-gradient(90deg,#FF5A5F,#FFD166)"></div>
              </div>
            </div>
            <button class="btn-gold" style="width:100%;justify-content:center;padding:13px;font-size:15px" onclick="HMJ.playChallenge()">
              ⚡ ENTER THE CHALLENGE
            </button>
          `}
        </div>
      </div>
    `;
  }

  function renderOnlineTab() {
    const prog = getProgress();
    const myU = currentUsername();
    hydrateAccountUploadedLevels();
    const myCount = hmj.communityLevels.filter(l => (l.creator || '').toLowerCase() === myU.toLowerCase()).length;
    let list = [...hmj.communityLevels];
    if (hmj.onlineFilter === 'rated') list = list.filter(l => l.rated || l.featured);
    else if (hmj.onlineFilter === 'mine') list = list.filter(l => (l.creator || '').toLowerCase() === myU.toLowerCase());
    else if (hmj.onlineFilter === 'liked') list.sort((a, b) => (b.likes || 0) - (a.likes || 0));
    else if (hmj.onlineFilter === 'recent') list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

    return `
      <div style="padding:18px;overflow-y:auto;flex:1">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:12px">
          <div>
            <div style="font-size:19px;font-weight:900">🌐 Online Community Levels & ⭐ Creator Rating</div>
            <div style="font-size:12px;color:var(--text-secondary)">Play player-made levels, like favorites, or open the <strong>⭐ Rate</strong> option! Your uploaded levels are saved permanently to your CatMsg account (<strong>@${esc(myU)}</strong>).</div>
          </div>
          <button class="btn-primary" onclick="HMJ.setTab('editor')">🛠️ Create & Publish Level</button>
        </div>

        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px">
          ${[
            { id: 'all', label: '🌐 All' },
            { id: 'rated', label: '⭐ Rated / Featured' },
            { id: 'liked', label: '👍 Most Liked' },
            { id: 'recent', label: '🕒 Recent' },
            { id: 'mine', label: `🐱 My Levels (${myCount})` }
          ].map(f => `<button class="${hmj.onlineFilter === f.id ? 'btn-gold' : 'btn-outline'}" style="padding:5px 10px;font-size:12px" onclick="HMJ.setOnlineFilter('${f.id}')">${f.label}</button>`).join('')}
        </div>

        <div style="display:flex;flex-direction:column;gap:12px">
          ${list.length === 0 ? `<div style="color:var(--text-muted);padding:20px;text-align:center">No levels match this filter yet — build one in the Level Editor!</div>` : list.map(lv => {
            const diff = getDiffInfo(lv.difficulty);
            const done = !!prog.completedLevels[lv.id];
            const best = prog.bestPercent[lv.id] || 0;
            const onlineStars = lv.stars || (lv.rated ? 3 : 1);
            const onlineFish = onlineStars * 5;
            const isRatingOpen = hmj.ratingTargetId === lv.id;
            const ringStyle = lv.ratingBadge === 'legendary'
              ? 'box-shadow:0 0 18px #FFD166;border-color:#FFD166'
              : lv.ratingBadge === 'epic'
                ? 'box-shadow:0 0 16px #FF7EB6;border-color:#FF7EB6'
                : lv.featured
                  ? 'box-shadow:0 0 12px #5CE1E6;border-color:#5CE1E6'
                  : '';

            return `
              <div class="quest-card" style="flex-direction:column;align-items:stretch;gap:10px;${lv.featured ? 'border-color:var(--gold)' : ''}">
                <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px">
                  <div style="display:flex;align-items:center;gap:12px">
                    <div style="width:48px;height:48px;border-radius:14px;background:rgba(0,0,0,0.4);border:2.5px solid ${diff.color};display:flex;flex-direction:column;align-items:center;justify-content:center;${ringStyle}">
                      <span style="font-size:20px;line-height:1">${diff.emoji}</span>
                      <span style="font-size:10px;font-weight:900;color:var(--gold)">${lv.rated ? `${lv.stars}★` : 'NA'}</span>
                    </div>
                    <div>
                      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                        <span style="font-weight:900;font-size:15.5px">${esc(lv.name)} ${done ? '✅' : ''}</span>
                        ${lv.ratingBadge && lv.ratingBadge !== 'unrated' ? `<span class="badge-tag" style="color:var(--gold);border-color:var(--gold)">${esc(lv.ratingBadge.toUpperCase())}</span>` : ''}
                      </div>
                      <div style="font-size:11.5px;color:var(--text-secondary)">by <strong>@${esc(lv.creator)}</strong> • ${diff.label} • <strong style="color:#5CE1E6">+${onlineFish} 🐟</strong> • 👍 ${lv.likes || 0} • ▶ ${lv.plays || 0} plays • Best ${best}%</div>
                      <div style="font-size:12px;color:var(--text-muted);margin-top:2px">${esc(lv.description || '')}</div>
                    </div>
                  </div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap">
                    <button class="btn-primary" style="padding:7px 12px;font-size:12px" onclick="HMJ.playOnlineLevel('${lv.id}')">▶ Play</button>
                    <button class="btn-outline" style="padding:7px 10px;font-size:12px" onclick="HMJ.likeOnlineLevel('${lv.id}')">👍 ${lv.likes || 0}</button>
                    <button class="btn-gold" style="padding:7px 10px;font-size:12px" onclick="HMJ.openRatingModal('${lv.id}')">⭐ Rate</button>
                    ${(String(lv.creator || '').toLowerCase() === myU.toLowerCase() && !SEED_COMMUNITY_LEVELS.some(s => s.id === lv.id)) ? `
                      <button class="btn-outline" style="padding:7px 10px;font-size:12px;border-color:rgba(92,225,230,0.55);color:var(--yarn-blue)" onclick="HMJ.editUploadedLevel('${lv.id}')">✏️ Edit</button>
                      <button class="btn-outline" style="padding:7px 10px;font-size:12px;border-color:rgba(255,107,107,0.55);color:var(--coral)" onclick="HMJ.deleteUploadedLevel('${lv.id}')">🗑️</button>
                    ` : ''}
                  </div>
                </div>

                ${isRatingOpen ? `
                  <div style="padding:12px;border-radius:12px;background:rgba(0,0,0,0.38);border:1.5px solid var(--gold);display:flex;flex-wrap:wrap;align-items:center;gap:10px">
                    <span style="font-weight:900;font-size:12.5px;color:var(--gold)">⭐ Creator Rating Option:</span>
                    <label style="font-size:12px">Stars:
                      <select id="hmj-rate-stars-${lv.id}" class="composer-input" style="padding:4px 8px;width:auto">
                        ${[1,2,3,4,5,6,7,8,9,10].map(n => `<option value="${n}" ${(lv.stars || 5) === n ? 'selected' : ''}>${n} ★</option>`).join('')}
                      </select>
                    </label>
                    <label style="font-size:12px">Difficulty:
                      <select id="hmj-rate-diff-${lv.id}" class="composer-input" style="padding:4px 8px;width:auto">
                        ${DIFFICULTIES.map(d => `<option value="${d.id}" ${lv.difficulty === d.id ? 'selected' : ''}>${d.emoji} ${d.label}</option>`).join('')}
                      </select>
                    </label>
                    <label style="font-size:12px">Rating Tier:
                      <select id="hmj-rate-badge-${lv.id}" class="composer-input" style="padding:4px 8px;width:auto">
                        <option value="star" ${lv.ratingBadge === 'star' ? 'selected' : ''}>⭐ Star Rated</option>
                        <option value="featured" ${lv.ratingBadge === 'featured' ? 'selected' : ''}>✨ Featured</option>
                        <option value="epic" ${lv.ratingBadge === 'epic' ? 'selected' : ''}>🔥 Epic</option>
                        <option value="legendary" ${lv.ratingBadge === 'legendary' ? 'selected' : ''}>👑 Legendary</option>
                      </select>
                    </label>
                    <button class="btn-primary" style="padding:6px 12px;font-size:12px" onclick="HMJ.submitCreatorRating('${lv.id}')">✅ Save Rating</button>
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderListsTab() {
    const prog = getProgress();
    const allMap = getAllPlayableLevelsMap();
    const allChoices = [...MAIN_LEVELS, ...hmj.communityLevels];

    return `
      <div style="padding:18px;overflow-y:auto;flex:1">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:14px">
          <div>
            <div style="font-size:19px;font-weight:900">📋 Level Lists</div>
            <div style="font-size:12px;color:var(--text-secondary)">Curated Geometry Dash-style playlists of levels! Beat every level in a list or create & publish your own List!</div>
          </div>
          <button class="btn-primary" onclick="HMJ.toggleCreateList()">${hmj.showCreateListForm ? '✕ Cancel' : '+ Create New List'}</button>
        </div>

        ${hmj.showCreateListForm ? `
          <div class="quest-card" style="flex-direction:column;align-items:stretch;gap:10px;border-color:var(--mint);margin-bottom:14px">
            <div style="font-weight:900;font-size:15px;color:var(--mint)">✨ Create & Publish a Level List</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <input id="hmj-list-name" class="composer-input" style="flex:2;min-width:180px" placeholder="List Name (e.g. Best Cat Extreme Pack)" />
              <select id="hmj-list-diff" class="composer-input" style="flex:1;min-width:120px">
                ${DIFFICULTIES.map(d => `<option value="${d.id}">${d.emoji} ${d.label}</option>`).join('')}
              </select>
            </div>
            <input id="hmj-list-desc" class="composer-input" placeholder="Short description of this list..." />
            <div style="font-size:12px;font-weight:800;color:var(--text-secondary)">Pick at least 2 levels to include:</div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;max-height:140px;overflow-y:auto;padding:6px;background:rgba(0,0,0,0.25);border-radius:10px">
              ${allChoices.map(l => `
                <label style="display:inline-flex;align-items:center;gap:5px;padding:5px 9px;background:var(--card-bg);border-radius:8px;font-size:12px;cursor:pointer">
                  <input type="checkbox" class="hmj-list-level-chk" value="${l.id}" />
                  <span>${esc(l.name)}</span>
                </label>
              `).join('')}
            </div>
            <button class="btn-primary" style="justify-content:center" onclick="HMJ.publishNewList()">☁️ Publish List Online</button>
          </div>
        ` : ''}

        <div style="display:flex;flex-direction:column;gap:12px">
          ${hmj.communityLists.map(ls => {
            const diff = getDiffInfo(ls.difficulty);
            const validIds = (ls.levelIds || []).filter(id => !!allMap[id]);
            const doneCount = validIds.filter(id => !!prog.completedLevels[id]).length;
            const expanded = hmj.selectedListId === ls.id;
            return `
              <div class="quest-card" style="flex-direction:column;align-items:stretch;gap:10px;border-color:${doneCount === validIds.length && validIds.length > 0 ? '#43D9AD' : 'var(--border)'}">
                <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px">
                  <div>
                    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                      <span style="font-weight:900;font-size:15.5px">📋 ${esc(ls.name)}</span>
                      <span class="badge-tag" style="color:${diff.color};border-color:${diff.color}">${diff.emoji} ${diff.label}</span>
                      <span class="badge-tag">${doneCount}/${validIds.length} Completed</span>
                      ${ls.id === 'list_starter_pack' ? `<span class="badge-tag" style="color:#FB923C;border-color:rgba(251,146,60,0.75);background:rgba(251,146,60,0.14);font-weight:900">🎁 Reward: 🍊😸 Orange Smiling Rolling Cat</span>` : ''}
                      ${ls.id === 'list_pro_training' ? `<span class="badge-tag" style="color:#38BDF8;border-color:rgba(56,189,248,0.75);background:rgba(56,189,248,0.14);font-weight:900">🎁 Reward: +10 💎 Diamonds</span>` : ''}
                    </div>
                    <div style="font-size:11.5px;color:var(--text-secondary);margin-top:3px">by <strong>@${esc(ls.creator)}</strong> • ${esc(ls.description || '')}</div>
                  </div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
                    ${ls.id === 'list_starter_pack' && doneCount === validIds.length && validIds.length > 0 ? `
                      <button class="${prog.selectedBallSkin === 'orange_smiling_cat' ? 'btn-outline' : 'btn-gold'}" style="padding:6px 10px;font-size:12px" onclick="HMJ.selectBallSkin('orange_smiling_cat')">
                        ${prog.selectedBallSkin === 'orange_smiling_cat' ? '✅ 🍊😸 Skin Equipped' : '🍊😸 Equip Rolling Skin'}
                      </button>
                    ` : ''}
                    ${ls.id === 'list_pro_training' && doneCount === validIds.length && validIds.length > 0 ? `
                      <button class="${(prog.claimedLists || []).includes('list_pro_training') ? 'btn-outline' : 'btn-gold'}" style="padding:6px 10px;font-size:12px" onclick="HMJ.claimExtremeListReward()">
                        ${(prog.claimedLists || []).includes('list_pro_training') ? '✅ +10 💎 Claimed' : '💎 Claim +10 Diamonds'}
                      </button>
                    ` : ''}
                    <button class="btn-outline" style="padding:6px 10px;font-size:12px" onclick="HMJ.likeList('${ls.id}')">👍 ${ls.likes || 0}</button>
                    <button class="btn-primary" style="padding:6px 12px;font-size:12px" onclick="HMJ.openList('${ls.id}')">${expanded ? '▲ Hide Levels' : '▼ View Levels'}</button>
                  </div>
                </div>
                ${expanded ? `
                  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px;padding-top:6px;border-top:1px solid var(--border)">
                    ${validIds.map((lid, i) => {
                      const lv = allMap[lid];
                      const done = !!prog.completedLevels[lid];
                      return `
                        <div style="padding:10px;border-radius:10px;background:rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:space-between;gap:8px">
                          <div style="min-width:0">
                            <div style="font-weight:800;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${i + 1}. ${esc(lv.name)} ${done ? '✅' : ''}</div>
                            <div style="font-size:11px;color:var(--text-muted)">⭐ ${lv.stars || 2} • Best ${prog.bestPercent[lid] || 0}%</div>
                          </div>
                          <button class="btn-primary" style="padding:5px 9px;font-size:11.5px;flex-shrink:0" onclick="HMJ.playLevelById('${lid}')">▶</button>
                        </div>
                      `;
                    }).join('')}
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderEditorTab() {
    const ed = hmj.editor;
    const tools = [
      { id: 'block',       label: '🧱 Block' },
      { id: 'spike',       label: '🔺 Spike' },
      { id: 'spike_down',  label: '🔻 Down Spike' },
      { id: 'pad',         label: '🟡 Jump Pad' },
      { id: 'pad_high',    label: '💗 High Pad' },
      { id: 'orb',         label: '🔵 Jump Orb' },
      { id: 'portal_ship', label: '🚀 Ship Portal' },
      { id: 'portal_ball', label: '🔴 Rolling Cat' },
      { id: 'portal_cube', label: '🟩 Cube Portal' },
      { id: 'portal_fast', label: '⚡ Fast' },
      { id: 'portal_slow', label: '🐢 Normal Spd' },
      { id: 'coin',        label: '🐾 Coin' },
      { id: 'finish',      label: '🏁 Finish' },
      { id: 'erase',       label: '🧹 Eraser' }
    ];

    return `
      <div style="flex:1;min-height:0;display:flex;overflow:hidden">
        <div id="hmj-editor-scroll-wrap" style="padding:14px 18px;overflow-y:auto;min-height:0;flex:1;display:flex;flex-direction:column;gap:10px">
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
            <input id="hmj-ed-name" class="composer-input" style="flex:2;min-width:150px;padding:7px 10px" value="${esc(ed.name)}" placeholder="Level Name..." oninput="HMJ.syncEditorMeta()" />
            <input id="hmj-ed-desc" class="composer-input" style="flex:2;min-width:160px;padding:7px 10px" value="${esc(ed.description)}" placeholder="Description..." oninput="HMJ.syncEditorMeta()" />
            <select id="hmj-ed-theme" class="composer-input" style="width:auto;padding:7px 10px" onchange="HMJ.syncEditorMeta()">
              ${Object.entries(THEMES).map(([k, v]) => `<option value="${k}" ${ed.theme === k ? 'selected' : ''}>🎨 ${v.name}</option>`).join('')}
            </select>
            <select id="hmj-ed-diff" class="composer-input" style="width:auto;padding:7px 10px" onchange="HMJ.syncEditorMeta()">
              ${DIFFICULTIES.map(d => `<option value="${d.id}" ${ed.difficulty === d.id ? 'selected' : ''}>${d.emoji} ${d.label}</option>`).join('')}
            </select>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:5px">
            ${tools.map(t => `
              <button class="${ed.tool === t.id ? 'btn-gold' : 'btn-outline'}" style="padding:5px 9px;font-size:11.5px" onclick="HMJ.setEditorTool('${t.id}')">${t.label}</button>
            `).join('')}
          </div>

          <div style="position:relative;border:2px solid var(--border);border-radius:14px;overflow:hidden;background:#09071A;max-width:920px;flex-shrink:0">
            <canvas id="hmj-editor-canvas" width="${CANVAS_W}" height="${CANVAS_H}" style="width:100%;height:auto;display:block;cursor:crosshair"></canvas>
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;max-width:920px;padding-bottom:8px">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
              <button class="btn-outline" style="padding:6px 10px;font-size:12px" onclick="HMJ.scrollEditor(-10)">◀◀ -10</button>
              <button class="btn-outline" style="padding:6px 10px;font-size:12px" onclick="HMJ.scrollEditor(-4)">◀ -4</button>
              <span id="hmj-ed-scroll-lbl" style="font-size:12px;font-weight:800;color:var(--text-secondary)">Cols ${ed.scrollX}–${ed.scrollX + 20}</span>
              <button class="btn-outline" style="padding:6px 10px;font-size:12px" onclick="HMJ.scrollEditor(4)">+4 ▶</button>
              <button class="btn-outline" style="padding:6px 10px;font-size:12px" onclick="HMJ.scrollEditor(10)">+10 ▶▶</button>
              <span id="hmj-ed-count" class="badge-tag">${ed.objects.length} objects</span>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button class="btn-outline" style="padding:7px 10px;font-size:12px" onclick="HMJ.undoEditor()">↩ Undo</button>
              <button class="btn-outline" style="padding:7px 10px;font-size:12px;color:var(--coral)" onclick="HMJ.clearEditor()">🧹 Clear</button>
              <button class="btn-gold" style="padding:7px 12px;font-size:12px" onclick="HMJ.playtestEditor()">▶ Playtest ${ed.verified ? '✅' : ''}</button>
              <button class="btn-primary" style="padding:7px 14px;font-size:12px" onclick="HMJ.publishEditorLevel()">${ed.editingLevelId ? '💾 Update Level' : '☁️ Publish & Save'}</button>
            </div>
          </div>
        </div>

        <!-- Classic Vertical Scrollbar Rail (▲ + Draggable Thumb + ▼) -->
        <div class="hmj-vscroll-rail" id="hmj-editor-vscroll" aria-label="Editor Scrollbar">
          <button type="button" class="hmj-vscroll-arrow" id="hmj-vscroll-up" title="Scroll Up">
            <svg width="10" height="10" viewBox="0 0 10 10"><polygon points="5,2 9,8 1,8" fill="currentColor"/></svg>
          </button>
          <div class="hmj-vscroll-track" id="hmj-vscroll-track">
            <div class="hmj-vscroll-thumb" id="hmj-vscroll-thumb"></div>
          </div>
          <button type="button" class="hmj-vscroll-arrow" id="hmj-vscroll-down" title="Scroll Down">
            <svg width="10" height="10" viewBox="0 0 10 10"><polygon points="1,2 9,2 5,8" fill="currentColor"/></svg>
          </button>
        </div>
      </div>
    `;
  }

  function renderSkinsTab() {
    const prog = getProgress();
    const style = getResolvedPlayerStyle(performance.now() / 1000);
    const previewBorder = style.glowFrameEnabled ? (prog.glowFrameColor === 'rainbow' ? '#FF7EB6' : style.glowColor) : style.borderColor;
    const previewGlow = style.glowFrameEnabled
      ? `box-shadow:0 0 22px ${previewBorder}, 0 0 0 3px ${previewBorder}99`
      : `box-shadow:0 6px 18px rgba(0,0,0,0.4)`;

    return `
      <div style="padding:18px;overflow-y:auto;flex:1;display:flex;flex-direction:column;gap:18px">
        <!-- LIVE PREVIEW & FISH WALLET BANNER -->
        <div class="quest-card" style="justify-content:space-between;flex-wrap:wrap;gap:14px;border-color:#5CE1E6;background:linear-gradient(135deg,#121833,#211740)">
          <div style="display:flex;align-items:center;gap:16px">
            <div style="width:68px;height:68px;border-radius:12px;background:${style.bodyColor};border:3.5px solid ${previewBorder};display:flex;align-items:center;justify-content:center;font-size:34px;${previewGlow}">
              ${renderSkinGlyphHtml(style.skin, 54)}
            </div>
            <div>
              <div style="font-weight:900;font-size:18px">🐱 Icon Kit & 🐟 Fish Shop</div>
              <div style="font-size:12.5px;color:var(--text-secondary);margin-top:3px">
                Cube: <strong>${esc(style.skin.name)}</strong> • Flying Cat: <strong>${esc(style.flyingSkin.name)}</strong> • Rolling Cat: <strong>${esc(style.ballSkin.name)}</strong> • Trail: <strong>${style.trail.icon} ${esc(style.trail.name)}</strong> • Glow: <strong>${style.glowFrameEnabled ? '🌟 ON' : 'OFF'}</strong>
              </div>
              <div style="height:8px;width:190px;border-radius:999px;margin-top:8px;background:${style.trail.preview}"></div>
            </div>
          </div>
          <div style="padding:10px 18px;border-radius:14px;background:rgba(92,225,230,0.14);border:2px solid #5CE1E6;text-align:center">
            <div style="font-size:10.5px;font-weight:900;color:#5CE1E6;letter-spacing:0.8px">YOUR FISH</div>
            <div style="font-size:22px;font-weight:900">🐟 ${prog.fish || 0}</div>
          </div>
        </div>

        <!-- DAILY 2-DIAMOND SHOP REWARD (MANUALLY CLAIMABLE) -->
        ${(() => {
          const todayKey = getHmjTodayDateKey();
          const claimedToday = prog.lastDailyDiamondClaimDate === todayKey;
          return `
            <div class="quest-card" style="justify-content:space-between;flex-wrap:wrap;gap:10px;border-color:#38BDF8;background:linear-gradient(135deg,rgba(56,189,248,0.16),rgba(168,85,247,0.12))">
              <div>
                <div style="font-weight:900;font-size:15px;color:#7DD3FC">💎 Daily Fish Shop Reward (+2 Diamonds)</div>
                <div style="font-size:11.5px;color:var(--text-secondary)">Claim <strong>+2 💎 Diamonds</strong> every day right here in the Fish Shop!</div>
              </div>
              <button class="${claimedToday ? 'btn-outline' : 'btn-gold'}" style="padding:8px 16px;font-weight:900" onclick="HMJ.claimDailyShopDiamonds()" ${claimedToday ? 'disabled' : ''}>
                ${claimedToday ? '✅ Claimed Today' : '💎 Claim +2 Diamonds'}
              </button>
            </div>
          `;
        })()}

        <!-- REDEEM SECRET FISH CODE BAR -->
        <div class="quest-card" style="justify-content:space-between;flex-wrap:wrap;gap:10px;border-color:rgba(92,225,230,0.55);background:linear-gradient(135deg,rgba(92,225,230,0.10),rgba(157,123,255,0.10))">
          <div style="min-width:190px">
            <div style="font-weight:900;font-size:14px;color:#5CE1E6">🎟️ Redeem Secret Fish Code</div>
            <div style="font-size:11.5px;color:var(--text-secondary)">Have a CatMsg Secret Code? Enter it here to claim 🐟 Fish (and any bonus rewards)!</div>
          </div>
          <div style="display:flex;gap:8px;flex:1;min-width:220px;max-width:380px">
            <input id="hmj-fish-code-input" class="composer-input" style="flex:1;padding:8px 12px" placeholder="Enter secret code..." onkeydown="if(event.key==='Enter'){HMJ.redeemFishCode()}" />
            <button class="btn-primary" style="background:linear-gradient(135deg,#0891B2,#5CE1E6);color:#0F172A;font-weight:900;padding:8px 14px" onclick="HMJ.redeemFishCode()">🐟 Redeem</button>
          </div>
        </div>

        <!-- SECTION 1: FREE COLOR PICKER & FREE GLOWING FRAME -->
        <div class="quest-card" style="flex-direction:column;align-items:stretch;gap:14px;border-color:var(--mint)">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">
            <div>
              <div style="font-weight:900;font-size:16px">🎨 Free Cube Color & 🌟 Free Glowing Frame</div>
              <div style="font-size:12px;color:var(--text-secondary)">100% Free customization! Pick any body color and toggle a glowing neon frame around your Cat Cube & Ship.</div>
            </div>
            <span class="badge-tag" style="color:var(--mint);border-color:var(--mint)">✨ 100% FREE</span>
          </div>

          <!-- Free Color Swatches -->
          <div>
            <div style="font-size:12px;font-weight:800;color:var(--text-secondary);margin-bottom:6px">Cube Body Color (Free):</div>
            <div style="display:flex;flex-wrap:wrap;gap:7px;align-items:center">
              ${FREE_COLOR_PRESETS.map(c => {
                const active = (prog.customColor || '') === c.hex;
                return `
                  <button class="${active ? 'btn-gold' : 'btn-outline'}" style="padding:5px 9px;font-size:11.5px;display:inline-flex;align-items:center;gap:6px" onclick="HMJ.setCustomColor('${c.hex}')">
                    <span style="width:13px;height:13px;border-radius:4px;background:${c.hex || style.skin.body};border:1px solid rgba(255,255,255,0.6);display:inline-block"></span>
                    <span>${esc(c.label)}</span>
                  </button>
                `;
              }).join('')}
              <label class="btn-outline" style="padding:4px 9px;font-size:11.5px;display:inline-flex;align-items:center;gap:6px;cursor:pointer">
                <span>🎨 Custom:</span>
                <input type="color" value="${esc(prog.customColor || style.skin.body)}" onchange="HMJ.setCustomColor(this.value)" style="width:22px;height:18px;border:none;background:transparent;cursor:pointer;padding:0" />
              </label>
            </div>
          </div>

          <!-- Free Glowing Frame Option -->
          <div style="padding-top:10px;border-top:1px solid var(--border);display:flex;flex-direction:column;gap:8px">
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">
              <div style="font-size:12.5px;font-weight:800">🌟 Glowing Frame Option (Free):</div>
              <button class="${prog.glowFrameEnabled ? 'btn-gold' : 'btn-outline'}" style="padding:6px 14px;font-size:12px" onclick="HMJ.toggleGlowFrame()">
                ${prog.glowFrameEnabled ? '🌟 Glowing Frame: ON' : '☆ Glowing Frame: OFF (Tap to Enable)'}
              </button>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:7px;align-items:center">
              ${GLOW_FRAME_PRESETS.map(g => {
                const active = prog.glowFrameEnabled && (prog.glowFrameColor || 'match') === g.hex;
                const swBg = g.hex === 'rainbow'
                  ? 'linear-gradient(90deg,#FF5A5F,#FFD166,#43D9AD,#5CE1E6,#C77DFF)'
                  : (g.hex === 'match' ? style.bodyColor : g.hex);
                return `
                  <button class="${active ? 'btn-gold' : 'btn-outline'}" style="padding:5px 9px;font-size:11.5px;display:inline-flex;align-items:center;gap:6px" onclick="HMJ.setGlowFrameColor('${g.hex}')">
                    <span style="width:13px;height:13px;border-radius:4px;background:${swBg};border:1px solid #fff;display:inline-block"></span>
                    <span>${esc(g.label)}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <!-- SECTION 2: FLYING CAT GAMEMODE SKINS -->
        <div>
          <div style="font-weight:900;font-size:17px;margin-bottom:10px">🚀 Flying Cat Skins (Flying Cat / Ship Gamemode)</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:12px">
            ${FLYING_SKINS.map(fs => {
              const owned = prog.unlockedFlyingSkins.includes(fs.id);
              const equipped = prog.selectedFlyingSkin === fs.id;
              const isGamer = fs.id === 'flying_gamer_cat';
              return `
                <div class="quest-card" style="flex-direction:column;align-items:center;text-align:center;gap:10px;border-color:${equipped ? '#43D9AD' : (isGamer ? '#10B981' : 'var(--border)')};opacity:${owned ? 1 : 0.78};background:${isGamer ? 'linear-gradient(145deg,#091F18,#10382A)' : ''}">
                  <div style="height:64px;display:flex;align-items:center;justify-content:center">
                    ${isGamer
                      ? renderFlyingGamerCatSvg(style.customColor || '#10B981', previewBorder, style.glowFrameEnabled)
                      : `<div style="font-size:38px;display:inline-flex;align-items:center;gap:4px"><span>🚀</span>${renderSkinGlyphHtml(style.skin, 38)}</div>`}
                  </div>
                  <div>
                    <div style="font-weight:900;font-size:14.5px">${fs.icon} ${esc(fs.name)}</div>
                    <div style="font-size:11.5px;color:var(--text-secondary);margin-top:2px">${owned ? '✅ Unlocked' : `🔒 ${esc(fs.unlockText)}`}</div>
                    <div style="font-size:11px;color:var(--text-muted);margin-top:4px;line-height:1.35">${esc(fs.desc)}</div>
                  </div>
                  <button class="${equipped ? 'btn-gold' : (owned ? 'btn-primary' : 'btn-outline')}" style="width:100%;justify-content:center;padding:7px;font-size:12px" onclick="HMJ.selectFlyingSkin('${fs.id}')">
                    ${equipped ? '✨ Equipped' : (owned ? 'Equip Flying Skin' : '🔒 Complete Console Story Quest')}
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- SECTION 2B: ROLLING CAT (BALL) GAMEMODE SKINS -->
        <div>
          <div style="font-weight:900;font-size:17px;margin-bottom:10px">🔴 Rolling Cat Skins (Rolling Cat / Ball Gamemode)</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:12px">
            ${BALL_SKINS.map(bs => {
              const owned = prog.unlockedBallSkins.includes(bs.id);
              const equipped = prog.selectedBallSkin === bs.id;
              const isOrange = bs.id === 'orange_smiling_cat';
              return `
                <div class="quest-card" style="flex-direction:column;align-items:center;text-align:center;gap:10px;border-color:${equipped ? '#43D9AD' : (isOrange ? '#FB923C' : 'var(--border)')};opacity:${owned ? 1 : 0.82};background:${isOrange ? 'linear-gradient(145deg,#2A1408,#431E09)' : ''}">
                  <div style="height:66px;display:flex;align-items:center;justify-content:center">
                    ${isOrange
                      ? renderOrangeSmilingBallSvg(60, previewBorder, style.glowFrameEnabled)
                      : `<div style="width:50px;height:50px;border-radius:50%;background:${style.bodyColor};border:3px solid ${previewBorder};display:flex;align-items:center;justify-content:center;font-size:24px;box-shadow:0 0 12px ${previewBorder}66">${renderSkinGlyphHtml(style.skin, 34)}</div>`}
                  </div>
                  <div>
                    <div style="font-weight:900;font-size:14.5px">${bs.icon} ${esc(bs.name)}</div>
                    <div style="font-size:11.5px;color:var(--text-secondary);margin-top:2px">${owned ? '✅ Unlocked' : `🔒 ${esc(bs.unlockText)}`}</div>
                    <div style="font-size:11px;color:var(--text-muted);margin-top:4px;line-height:1.35">${esc(bs.desc)}</div>
                  </div>
                  ${owned
                    ? `<button class="${equipped ? 'btn-gold' : 'btn-primary'}" style="width:100%;justify-content:center;padding:7px;font-size:12px" onclick="HMJ.selectBallSkin('${bs.id}')">
                        ${equipped ? '✨ Equipped' : 'Equip Rolling Cat Skin'}
                      </button>`
                    : `<button class="btn-outline" style="width:100%;justify-content:center;padding:7px;font-size:12px;color:#FB923C;border-color:rgba(251,146,60,0.65)" onclick="HMJ.setTab('lists')">
                        📋 Go to Starter Cat Pack List
                      </button>`}
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- SECTION 3: CAT ICONS (FISH SHOP + UNLOCKABLES) -->
        <div>
          <div style="font-weight:900;font-size:17px;margin-bottom:10px">🐱 Cat Icons (Buy with 🐟 Fish or Unlock!)</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(195px,1fr));gap:12px">
            ${CUBE_SKINS.filter(sk => (!sk.basementExclusive && !sk.basementShop) || prog.unlockedSkins.includes(sk.id)).map(sk => {
              const owned = prog.unlockedSkins.includes(sk.id);
              const equipped = prog.selectedSkin === sk.id;
              const canBuy = !owned && sk.priceFish > 0;
              return `
                <div class="quest-card" style="flex-direction:column;align-items:center;text-align:center;gap:9px;border-color:${equipped ? '#43D9AD' : (canBuy ? 'rgba(92,225,230,0.45)' : 'var(--border)')};opacity:${owned || canBuy ? 1 : 0.65}">
                  <div style="width:56px;height:56px;border-radius:10px;background:${sk.body};border:3px solid ${sk.border};display:flex;align-items:center;justify-content:center;font-size:29px;box-shadow:0 0 14px ${sk.trail}66">
                    ${renderSkinGlyphHtml(sk, 44)}
                  </div>
                  <div>
                    <div style="font-weight:900;font-size:14px">${esc(sk.name)}</div>
                    <div style="font-size:11px;color:var(--text-secondary);margin-top:2px">${owned ? '✅ Owned' : esc(sk.unlockText)}</div>
                  </div>
                  <button class="${equipped ? 'btn-gold' : (owned || canBuy ? 'btn-primary' : 'btn-outline')}" style="width:100%;justify-content:center;padding:7px;font-size:12px" onclick="HMJ.selectSkin('${sk.id}')">
                    ${equipped ? '✨ Equipped' : (owned ? 'Equip Icon' : (canBuy ? `🐟 Buy (${sk.priceFish})` : '🔒 Locked'))}
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- SECTION 3: TRAILS (FISH SHOP) -->
        <div>
          <div style="font-weight:900;font-size:17px;margin-bottom:10px">✨ Trails (Buy with 🐟 Fish!)</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(225px,1fr));gap:12px">
            ${TRAILS.filter(tr => !tr.basementShop || prog.unlockedTrails.includes(tr.id)).map(tr => {
              const owned = prog.unlockedTrails.includes(tr.id);
              const equipped = prog.selectedTrail === tr.id;
              return `
                <div class="quest-card" style="flex-direction:column;align-items:stretch;gap:9px;border-color:${equipped ? '#43D9AD' : 'var(--border)'}">
                  <div style="display:flex;align-items:center;gap:8px">
                    <span style="font-size:22px">${tr.icon}</span>
                    <div>
                      <div style="font-weight:900;font-size:14px">${esc(tr.name)}</div>
                      <div style="font-size:11px;color:var(--text-secondary)">${owned ? '✅ Owned' : `🐟 ${tr.priceFish} Fish`}</div>
                    </div>
                  </div>
                  <div style="height:10px;border-radius:999px;background:${tr.preview};box-shadow:0 0 10px rgba(255,255,255,0.2)"></div>
                  <div style="font-size:11.5px;color:var(--text-muted);line-height:1.35">${esc(tr.desc)}</div>
                  <button class="${equipped ? 'btn-gold' : 'btn-primary'}" style="width:100%;justify-content:center;padding:7px;font-size:12px" onclick="HMJ.selectTrail('${tr.id}')">
                    ${equipped ? '✨ Equipped' : (owned ? 'Equip Trail' : `🐟 Buy Trail (${tr.priceFish})`)}
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function renderPlayTab() {
    const lv = hmj.activeLevel;
    const play = hmj.play;
    if (!lv) return '';
    return `
      <div style="padding:14px 18px;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;overflow-y:auto">
        <div style="width:100%;max-width:860px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">
          <div style="display:flex;align-items:center;gap:10px">
            <button class="btn-outline" style="padding:6px 10px;font-size:12px" onclick="HMJ.backFromPlay()">◀ Back</button>
            <div>
              <div style="font-weight:900;font-size:15px">${esc(lv.name)} ${play.practiceMode ? '<span class="badge-tag" style="color:var(--mint);border-color:var(--mint)">PRACTICE</span>' : ''}</div>
              <div style="font-size:11px;color:var(--text-secondary)">by ${esc(lv.creator)} • <span id="hmj-hud-att">Attempt ${play.attempts}</span> • <span id="hmj-hud-mode">🟩 CUBE</span></div>
            </div>
          </div>
          <div style="flex:1;min-width:160px;max-width:260px">
            <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:900;margin-bottom:3px">
              <span>Progress</span><span id="hmj-hud-pct">0%</span>
            </div>
            <div style="height:10px;background:rgba(0,0,0,0.45);border-radius:999px;overflow:hidden;border:1px solid var(--border)">
              <div id="hmj-hud-bar" style="height:100%;width:0%;background:linear-gradient(90deg,#5CE1E6,#FFD166)"></div>
            </div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button class="${play.practiceMode ? 'btn-gold' : 'btn-outline'}" style="padding:6px 10px;font-size:12px" onclick="HMJ.togglePractice()">💎 ${play.practiceMode ? 'Normal Mode' : 'Practice'}</button>
            ${play.practiceMode ? `<button class="btn-primary" style="padding:6px 10px;font-size:12px" onclick="HMJ.placeCheckpoint()">+ Checkpoint (Z)</button>` : ''}
            <button class="btn-outline" style="padding:6px 10px;font-size:12px" onclick="HMJ.restartRun()">🔁 Retry (R)</button>
          </div>
        </div>

        <div style="position:relative;width:100%;max-width:860px;border:2.5px solid var(--paw-pink);border-radius:16px;overflow:hidden;box-shadow:0 16px 40px rgba(0,0,0,0.55);user-select:none;-webkit-user-select:none">
          <canvas id="hmj-canvas" width="${CANVAS_W}" height="${CANVAS_H}"
            style="width:100%;height:auto;display:block;touch-action:none;cursor:pointer"
            onpointerdown="HMJ.pointerDown(event)" onpointerup="HMJ.pointerUp()" onpointercancel="HMJ.pointerUp()"></canvas>

          <div id="hmj-victory-overlay" style="display:none;position:absolute;inset:0;background:rgba(12,10,24,0.82);backdrop-filter:blur(4px);flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:20px;text-align:center">
            <div style="font-size:48px">🏆🐱✨</div>
            <div style="font-weight:900;font-size:26px;color:var(--gold)">LEVEL COMPLETE!</div>
            <div id="hmj-victory-sub" style="font-size:14px;color:#FFFFFF;max-width:460px"></div>
            <div style="display:flex;gap:10px;margin-top:6px">
              <button class="btn-outline" onclick="HMJ.restartRun()">🔁 Play Again</button>
              <button class="btn-primary" onclick="HMJ.backFromPlay()">✅ Continue</button>
            </div>
          </div>
        </div>

        <div style="font-size:12px;color:var(--text-secondary);text-align:center">
          Controls: <strong>Space / Up / W / Click / Hold Screen</strong> to Jump (Cube), Fly Up (Ship), or Flip Gravity on Floor/Ceiling (🔴 Rolling Cat) • <strong>R</strong> Retry • <strong>Esc</strong> Pause
        </div>
      </div>
    `;
  }

  function renderAdminTab() {
    if (!isOwnerUser()) {
      return `<div style="padding:24px;color:var(--coral);font-weight:800">🔒 Owner access required.</div>`;
    }
    const adm = hmj.admin;
    const players = Array.isArray(adm.players) ? adm.players : [];
    const selectedPlayer = players.find(p => p.username === (adm.targetUser || '').toLowerCase().trim());

    return `
      <div style="padding:18px;overflow-y:auto;flex:1;display:flex;flex-direction:column;gap:16px">
        <!-- HEADER BANNER -->
        <div class="quest-card" style="justify-content:space-between;flex-wrap:wrap;gap:12px;border-color:rgba(239,68,68,0.65);background:linear-gradient(135deg,rgba(127,29,29,0.45),rgba(180,83,9,0.28),rgba(24,20,42,0.9))">
          <div style="display:flex;align-items:center;gap:12px">
            <div style="width:48px;height:48px;border-radius:14px;background:linear-gradient(135deg,#EF4444,#F59E0B);display:flex;align-items:center;justify-content:center;font-size:26px;box-shadow:0 6px 16px rgba(239,68,68,0.4)">🛡️</div>
            <div>
              <div style="font-weight:900;font-size:18px;color:#FCA5A5">Hyper Meow Jump — Anti-Cheat Admin Panel</div>
              <div style="font-size:12px;color:var(--text-secondary);margin-top:2px">Decrease, set, or reset ⭐ Stars for any player (including yourself) to punish cheaters. Syncs permanently to cloud!</div>
            </div>
          </div>
          <button class="btn-outline" style="border-color:rgba(255,209,102,0.55);color:var(--gold)" onclick="HMJ.adminRefreshPlayers()">
            ${adm.loading ? '⏳ Loading...' : '🔄 Refresh Players'}
          </button>
        </div>

        <!-- STAR PUNISHMENT CONTROL PANEL -->
        <div class="quest-card" style="flex-direction:column;align-items:stretch;gap:12px;border-color:rgba(255,107,107,0.55)">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">
            <span style="font-weight:900;font-size:15px;color:#FF6B6B">⚖️ Decrease / Punish Player Stars</span>
            ${selectedPlayer ? `<span class="badge-tag" style="color:var(--gold);border-color:rgba(255,209,102,0.55)">Selected: @${esc(selectedPlayer.username)} • ⭐ ${selectedPlayer.stars} Stars</span>` : ''}
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px">
            <div>
              <div style="font-size:11.5px;font-weight:800;color:var(--text-secondary);margin-bottom:4px">Target Player Username (including yourself)</div>
              <input id="hmj-admin-target" class="composer-input" style="width:100%;padding:8px 11px" value="${esc(adm.targetUser || 'abood')}" placeholder="e.g. abood or cheater_name" oninput="HMJ.adminTypeTarget(this.value)" />
            </div>
            <div>
              <div style="font-size:11.5px;font-weight:800;color:var(--text-secondary);margin-bottom:4px">⭐ Stars Amount (to Decrease or Set)</div>
              <input id="hmj-admin-star-amount" type="number" min="0" class="composer-input" style="width:100%;padding:8px 11px" value="${esc(String(adm.starAmount !== undefined ? adm.starAmount : '5'))}" oninput="HMJ.adminSetAmount(this.value)" />
            </div>
            <div>
              <div style="font-size:11.5px;font-weight:800;color:var(--text-secondary);margin-bottom:4px">Reason (Optional)</div>
              <input id="hmj-admin-reason" class="composer-input" style="width:100%;padding:8px 11px" value="${esc(adm.reason || 'Cheating / Exploiting')}" placeholder="e.g. Cheating / Exploiting" />
            </div>
          </div>

          <!-- Quick Star Decrease Presets -->
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
            <span style="font-size:11.5px;font-weight:800;color:var(--text-muted)">Quick Amount:</span>
            ${[1, 3, 5, 10, 25, 50, 100].map(n => `
              <button class="btn-outline" style="padding:5px 10px;font-size:11.5px;color:#FF6B6B;border-color:rgba(255,107,107,0.45)" onclick="HMJ.adminSetAmount(${n})">-${n} ⭐</button>
            `).join('')}
          </div>

          <!-- Action Buttons -->
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:2px">
            <button class="btn-primary" style="background:linear-gradient(135deg,#EF4444,#DC2626);border-color:#EF4444;padding:9px 16px;font-weight:900" onclick="HMJ.adminDecreaseStars()">
              ⬇️ Decrease Stars
            </button>
            <button class="btn-outline" style="color:var(--gold);border-color:rgba(255,209,102,0.55);padding:9px 14px" onclick="HMJ.adminSetStars()">
              🎯 Set Exact Stars
            </button>
            <button class="btn-outline" style="color:#FF6B6B;border-color:rgba(239,68,68,0.65);background:rgba(239,68,68,0.12);padding:9px 14px;font-weight:900" onclick="HMJ.adminResetStars()">
              💀 Reset Player Stars to 0
            </button>
          </div>
        </div>

        <!-- GIVE DIAMONDS & FISH TO ANY PLAYER (OWNER ONLY) -->
        <div class="quest-card" style="flex-direction:column;align-items:stretch;gap:12px;border-color:#38BDF8;background:linear-gradient(135deg,rgba(56,189,248,0.12),rgba(16,185,129,0.10))">
          <div style="font-weight:900;font-size:15px;color:#7DD3FC">🎁 Give 💎 Diamonds & 🐟 Fish to Selected Player</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">
            <div style="display:flex;flex-direction:column;gap:6px">
              <div style="font-size:11.5px;font-weight:800;color:#7DD3FC">💎 Diamonds Amount</div>
              <div style="display:flex;gap:6px">
                <input id="hmj-admin-give-diamonds" type="number" min="1" class="composer-input" style="flex:1;padding:8px 10px" value="20" />
                <button class="btn-primary" style="background:linear-gradient(135deg,#0284C7,#38BDF8);color:#0F172A;font-weight:900;padding:8px 14px" onclick="HMJ.adminGiveCurrency('diamonds')">+ Give 💎</button>
              </div>
              <div style="display:flex;gap:5px;flex-wrap:wrap">
                ${[5, 10, 20, 50].map(n => `<button class="btn-outline" style="padding:3px 8px;font-size:11px;color:#7DD3FC" onclick="HMJ.adminGiveCurrency('diamonds', ${n})">+${n} 💎</button>`).join('')}
              </div>
            </div>
            <div style="display:flex;flex-direction:column;gap:6px">
              <div style="font-size:11.5px;font-weight:800;color:#5CE1E6">🐟 Fish Amount</div>
              <div style="display:flex;gap:6px">
                <input id="hmj-admin-give-fish" type="number" min="1" class="composer-input" style="flex:1;padding:8px 10px" value="50" />
                <button class="btn-primary" style="background:linear-gradient(135deg,#0891B2,#5CE1E6);color:#0F172A;font-weight:900;padding:8px 14px" onclick="HMJ.adminGiveCurrency('fish')">+ Give 🐟</button>
              </div>
              <div style="display:flex;gap:5px;flex-wrap:wrap">
                ${[25, 50, 100, 250].map(n => `<button class="btn-outline" style="padding:3px 8px;font-size:11px;color:#5CE1E6" onclick="HMJ.adminGiveCurrency('fish', ${n})">+${n} 🐟</button>`).join('')}
              </div>
            </div>
          </div>
        </div>

        <!-- PLAYER LEADERBOARD & QUICK-PUNISH TABLE -->
        <div class="quest-card" style="flex-direction:column;align-items:stretch;gap:10px">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">
            <span style="font-weight:900;font-size:15px">👥 All Players by ⭐ Stars (${players.length})</span>
            <span style="font-size:11.5px;color:var(--text-muted)">Click any player to select or use quick punish buttons</span>
          </div>

          ${players.length === 0 ? `
            <div style="font-size:12.5px;color:var(--text-muted);padding:10px 0">${adm.loading ? '⏳ Syncing players from cloud...' : 'No players loaded yet. Click Refresh Players.'}</div>
          ` : `
            <div style="display:flex;flex-direction:column;gap:7px">
              ${players.map((p, idx) => {
                const isSelected = p.username === (adm.targetUser || '').toLowerCase().trim();
                return `
                  <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;padding:10px 12px;border-radius:12px;background:${isSelected ? 'rgba(239,68,68,0.16)' : 'var(--rail-bg)'};border:1.5px solid ${isSelected ? 'rgba(239,68,68,0.65)' : 'var(--border)'}">
                    <div style="display:flex;align-items:center;gap:10px;cursor:pointer;min-width:180px;flex:1" onclick="HMJ.adminSelectPlayer('${esc(p.username)}')">
                      <span style="font-weight:900;font-size:12px;color:var(--text-muted);width:22px">#${idx + 1}</span>
                      <span style="font-size:20px">${esc(p.avatarEmoji || '🐱')}</span>
                      <div style="min-width:0">
                        <div style="font-weight:900;font-size:13.5px;display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                          <span>@${esc(p.username)}</span>
                          ${p.isSelf ? `<span class="badge-tag" style="color:var(--gold);border-color:rgba(255,209,102,0.55);font-size:10px">👑 You</span>` : ''}
                        </div>
                        <div style="font-size:11.5px;color:var(--text-secondary)">
                          <strong style="color:var(--gold)">⭐ ${p.stars} Stars</strong> • 🐟 ${p.fish || 0} Fish • 🔨 ${p.creatorPoints || 0} CP
                        </div>
                      </div>
                    </div>
                    <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap">
                      <button class="btn-outline" style="padding:4px 8px;font-size:11px;color:#FF6B6B;border-color:rgba(255,107,107,0.45)" onclick="HMJ.adminQuickDecrease('${esc(p.username)}', 1)">-1 ⭐</button>
                      <button class="btn-outline" style="padding:4px 8px;font-size:11px;color:#FF6B6B;border-color:rgba(255,107,107,0.45)" onclick="HMJ.adminQuickDecrease('${esc(p.username)}', 5)">-5 ⭐</button>
                      <button class="btn-outline" style="padding:4px 8px;font-size:11px;color:#FF6B6B;border-color:rgba(255,107,107,0.45)" onclick="HMJ.adminQuickDecrease('${esc(p.username)}', 10)">-10 ⭐</button>
                      <button class="btn-outline" style="padding:4px 8px;font-size:11px;color:#FCA5A5;border-color:rgba(239,68,68,0.65);background:rgba(239,68,68,0.12)" onclick="HMJ.adminQuickReset('${esc(p.username)}')">💀 0 ⭐</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>

        ${adm.log.length > 0 ? `
          <div class="quest-card" style="flex-direction:column;align-items:stretch;gap:8px;border-color:rgba(255,209,102,0.35)">
            <div style="font-weight:900;font-size:14px;color:var(--gold)">📜 Recent Admin Punishments</div>
            ${adm.log.map(entry => `
              <div style="font-size:12px;color:var(--text-secondary);display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;padding:6px 10px;border-radius:8px;background:var(--rail-bg)">
                <span>🛡️ <strong>@${esc(entry.username)}</strong>: ${entry.prevStars} ⭐ → <strong style="color:#FF6B6B">${entry.nextStars} ⭐</strong> (${esc(entry.reason)})</span>
                <span style="color:var(--text-muted)">${esc(entry.time)}</span>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;
  }

  let _lastHmjRenderedTab = null;

  function renderHmj() {
    const root = hmj.rootEl || document.getElementById('hmj-root');
    if (!root) return;
    hmj.rootEl = root;

    // Preserve scroll positions when re-rendering the same tab (e.g. buying/equipping in Shop, claiming quests, editing)
    const sameTab = (_lastHmjRenderedTab === hmj.tab);
    const savedScrolls = [];
    if (sameTab) {
      const prevContainer = root.firstElementChild;
      if (prevContainer) {
        const allPrev = [prevContainer, ...prevContainer.querySelectorAll('*')];
        for (let i = 0; i < allPrev.length; i++) {
          const el = allPrev[i];
          if (el.scrollTop > 0) {
            savedScrolls.push({ id: el.id || null, idx: i, top: el.scrollTop });
          }
        }
      }
    }
    _lastHmjRenderedTab = hmj.tab;

    let body = '';
    if (hmj.tab === 'play') body = renderPlayTab();
    else if (hmj.tab === 'daily') body = renderDailyQuestsTab();
    else if (hmj.tab === 'story') body = renderStoryTab();
    else if (hmj.tab === 'gauntlets') body = renderGauntletsTab();
    else if (hmj.tab === 'challenge') body = renderChallengeTab();
    else if (hmj.tab === 'basement') body = renderBasementTab();
    else if (hmj.tab === 'online') body = renderOnlineTab();
    else if (hmj.tab === 'lists') body = renderListsTab();
    else if (hmj.tab === 'leaderboard') body = renderLeaderboardTab();
    else if (hmj.tab === 'editor') body = renderEditorTab();
    else if (hmj.tab === 'skins') body = renderSkinsTab();
    else if (hmj.tab === 'admin' && isOwnerUser()) body = renderAdminTab();
    else body = renderMainLevelsTab();

    root.innerHTML = `
      <div style="display:flex;flex-direction:column;height:100%;min-height:0;background:var(--chat-bg)">
        ${renderTopHeader()}
        ${body}
      </div>
    `;

    // Restore scroll positions synchronously so clicking buttons never jumps back to top
    if (sameTab && savedScrolls.length > 0) {
      const nextContainer = root.firstElementChild;
      if (nextContainer) {
        const allNext = [nextContainer, ...nextContainer.querySelectorAll('*')];
        for (const s of savedScrolls) {
          const target = (s.id ? document.getElementById(s.id) : null) || allNext[s.idx];
          if (target) target.scrollTop = s.top;
        }
      }
    }

    if (hmj.tab === 'editor') {
      const edCanvas = document.getElementById('hmj-editor-canvas');
      if (edCanvas) {
        edCanvas.addEventListener('click', handleEditorCanvasClick);
        drawEditorCanvas();
      }
      initEditorCustomScrollbar();
    } else if (_hmjEditorScrollRO) {
      try { _hmjEditorScrollRO.disconnect(); } catch (_) {}
      _hmjEditorScrollRO = null;
    }
  }

  let _hmjEditorScrollRO = null;

  function initEditorCustomScrollbar() {
    const wrap = document.getElementById('hmj-editor-scroll-wrap');
    const track = document.getElementById('hmj-vscroll-track');
    const thumb = document.getElementById('hmj-vscroll-thumb');
    const upBtn = document.getElementById('hmj-vscroll-up');
    const downBtn = document.getElementById('hmj-vscroll-down');
    if (!wrap || !track || !thumb || !upBtn || !downBtn) return;

    if (typeof hmj.editor.scrollTopY === 'number' && hmj.editor.scrollTopY > 0) {
      wrap.scrollTop = hmj.editor.scrollTopY;
    }

    const updateThumb = () => {
      const trackH = track.clientHeight || 1;
      const scrollH = Math.max(wrap.scrollHeight, wrap.clientHeight, 1);
      const clientH = wrap.clientHeight || 1;
      const maxScroll = Math.max(0, scrollH - clientH);
      if (maxScroll <= 1) {
        thumb.style.height = Math.max(28, trackH - 4) + 'px';
        thumb.style.top = '2px';
        thumb.style.opacity = '0.45';
        return;
      }
      thumb.style.opacity = '1';
      const usableH = Math.max(28, trackH - 4);
      const thumbH = Math.min(usableH, Math.max(28, Math.round((clientH / scrollH) * usableH)));
      const ratio = Math.min(1, Math.max(0, wrap.scrollTop / maxScroll));
      const topPx = 2 + Math.round(ratio * (usableH - thumbH));
      thumb.style.height = thumbH + 'px';
      thumb.style.top = topPx + 'px';
    };

    wrap.addEventListener('scroll', () => {
      hmj.editor.scrollTopY = wrap.scrollTop;
      updateThumb();
    });

    // Hold-to-scroll on ▲ and ▼ arrows
    const bindArrow = (btn, dir) => {
      let holdTimer = null;
      let holdInterval = null;
      const stopHold = () => {
        if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
        if (holdInterval) { clearInterval(holdInterval); holdInterval = null; }
      };
      btn.onpointerdown = (e) => {
        e.preventDefault();
        wrap.scrollBy({ top: dir * 90, behavior: 'smooth' });
        stopHold();
        holdTimer = setTimeout(() => {
          holdInterval = setInterval(() => {
            wrap.scrollTop += dir * 24;
          }, 30);
        }, 260);
      };
      btn.onpointerup = stopHold;
      btn.onpointerleave = stopHold;
      btn.onpointercancel = stopHold;
    };
    bindArrow(upBtn, -1);
    bindArrow(downBtn, 1);

    // Drag thumb smoothly
    let dragging = false;
    let dragStartY = 0;
    let dragStartScroll = 0;

    thumb.onpointerdown = (e) => {
      e.preventDefault();
      e.stopPropagation();
      dragging = true;
      dragStartY = e.clientY;
      dragStartScroll = wrap.scrollTop;
      thumb.classList.add('dragging');
      try { thumb.setPointerCapture(e.pointerId); } catch (_) {}
    };

    thumb.onpointermove = (e) => {
      if (!dragging) return;
      e.preventDefault();
      const maxScroll = Math.max(0, wrap.scrollHeight - wrap.clientHeight);
      const usableH = Math.max(1, (track.clientHeight - 4) - thumb.offsetHeight);
      if (maxScroll <= 0 || usableH <= 0) return;
      const deltaY = e.clientY - dragStartY;
      wrap.scrollTop = dragStartScroll + (deltaY / usableH) * maxScroll;
    };

    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      thumb.classList.remove('dragging');
      if (e && e.pointerId !== undefined) {
        try { thumb.releasePointerCapture(e.pointerId); } catch (_) {}
      }
    };
    thumb.onpointerup = endDrag;
    thumb.onpointercancel = endDrag;
    thumb.onlostpointercapture = endDrag;

    // Click track to jump to position
    track.onpointerdown = (e) => {
      if (e.target === thumb) return;
      e.preventDefault();
      const rect = track.getBoundingClientRect();
      const clickY = e.clientY - rect.top;
      const maxScroll = Math.max(0, wrap.scrollHeight - wrap.clientHeight);
      if (maxScroll <= 0) return;
      const ratio = Math.min(1, Math.max(0, (clickY - thumb.offsetHeight / 2) / Math.max(1, rect.height - thumb.offsetHeight)));
      wrap.scrollTo({ top: ratio * maxScroll, behavior: 'smooth' });
    };

    if (_hmjEditorScrollRO) {
      try { _hmjEditorScrollRO.disconnect(); } catch (_) {}
      _hmjEditorScrollRO = null;
    }
    if (typeof ResizeObserver !== 'undefined') {
      _hmjEditorScrollRO = new ResizeObserver(updateThumb);
      _hmjEditorScrollRO.observe(wrap);
      _hmjEditorScrollRO.observe(track);
    }

    updateThumb();
    requestAnimationFrame(updateThumb);
  }

  window.HyperMeowJump = {
    mount(el) {
      hmj.rootEl = el;
      hydrateAccountUploadedLevels();
      syncCloudGameData();
      renderHmj();
      if (hmj.tab === 'play' && hmj.activeLevel && !hmj.play.running) {
        hmj.play.running = true;
        hmj.play.rafId = requestAnimationFrame(gameTick);
      }
    },
    unmount() {
      stopEngine();
      if (_hmjEditorScrollRO) {
        try { _hmjEditorScrollRO.disconnect(); } catch (_) {}
        _hmjEditorScrollRO = null;
      }
      hmj.rootEl = null;
    },
    isBusy() {
      return hmj.tab === 'play' || hmj.tab === 'editor';
    }
  };
})();
