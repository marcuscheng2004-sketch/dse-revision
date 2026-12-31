(function () {
  'use strict';

  const STORAGE_KEY = 'dse_chem_rewards_v1';

  const RANKS = [
    { lv: 1, xp: 0,    title: 'Lab Apprentice' },
    { lv: 2, xp: 150,  title: 'Bunsen Rookie' },
    { lv: 3, xp: 400,  title: 'Reagent Specialist' },
    { lv: 4, xp: 800,  title: 'Titration Ace' },
    { lv: 5, xp: 1400, title: 'Precipitate Master' },
    { lv: 6, xp: 2200, title: 'Synthesis Pro' },
    { lv: 7, xp: 3200, title: 'DSE 5* Scholar' },
    { lv: 8, xp: 4500, title: 'DSE 5** Alchemist' }
  ];

  const TIER_ORDER = { none: 0, bronze: 1, silver: 2, gold: 3 };

  const APP_CATALOG = [
    {
      id: 'planet-earth',
      book: '1A · Ch 1–4',
      title: 'Planet Earth',
      subtitle: 'Atmosphere, Ocean, Flame Tests, Gas/Ion Tests & Limestone Cycle',
      file: 'planet-earth.html',
      icon: '🌍',
      accent: '#10b981',
      deckIds: ['classify', 'change', 'air', 'flame', 'tests', 'ocean', 'ores', 'limestone', 'match', 'trap', 'order']
    },
    {
      id: 'microscopic-world-1',
      book: '1B · Ch 5–9',
      title: 'Microscopic World I',
      subtitle: 'Elements, Ions, Complex Ions, Formulas, Ion Colours & Structures',
      file: 'microscopic-world-1.html',
      icon: '⚛️',
      accent: '#38bdf8',
      deckIds: ['name2sym', 'sym2name', 'classify', 'ion', 'complex2form', 'complex2name', 'ionic', 'molecule', 'compound', 'colours', 'salt_mig', 'bonding', 'struct_sub', 'struct_prop']
    },
    {
      id: 'metals',
      book: '1C · Ch 10–13',
      title: 'Metals',
      subtitle: 'Earth\'s Crust, Reactivity Series Drag & Rank, Extraction & Rusting',
      file: 'metal.html',
      icon: 'Fe',
      accent: '#f59e0b',
      deckIds: ['rank_full13', 'rank_crust4', 'crust', 'ores', 'extract', 'concept', 'react', 'reactions', 'rusting']
    },
    {
      id: 'acids-and-bases',
      book: '2A · Ch 14–19',
      title: 'Acids and Bases',
      subtitle: 'Precipitates, Indicators, pH, Strength, Salt Solubility & Titration',
      file: 'acids-and-bases.html',
      icon: '🧪',
      accent: '#22d3ee',
      deckIds: ['precip', 'acids_bases', 'ph_ind', 'strong_cls', 'strength_mc', 'sol_cls', 'salt_prep', 'titration', 'match', 'trap', 'order']
    },
    {
      id: 'fossil-fuels',
      book: '2B · Ch 20–23',
      title: 'Fossil Fuels & Carbon Compounds',
      subtitle: 'Petroleum Fractions, Air Pollution, IUPAC, Alkanes/Alkenes & Polymers',
      file: 'fossil-fuels-carbon-compounds.html',
      icon: '⛽',
      accent: '#fb923c',
      deckIds: ['petroleum', 'pollution', 'series', 'iupac', 'alkane_sub', 'crack_alkene', 'alk_vs_ene', 'polymers', 'match', 'trap', 'order']
    },
    {
      id: 'microscopic-world-2',
      book: '3A · Ch 24–27',
      title: 'Microscopic World II',
      subtitle: 'Non-Octet Structures, VSEPR Shapes, Polarity, IMF & Structure of Ice',
      file: 'microscopic-world-2.html',
      icon: '◈',
      accent: '#a78bfa',
      deckIds: ['octet_cls', 'octet_mc', 'shapes', 'polar_cls', 'en_jet', 'hbond_cls', 'imf_mc', 'ice_mc', 'match', 'trap', 'order']
    },
    {
      id: 'rate-and-equilibrium',
      book: '4A · Ch 36–41',
      title: 'Rate, Molar Volume & Equilibrium',
      subtitle: 'Reaction Rates & Factors, Molar Volume (24 dm³), Dynamic Equilibrium, Kc & Le Châtelier',
      file: 'rate-and-equilibrium.html',
      icon: '⚖️',
      accent: '#f43f5e',
      deckIds: ['rate_graph', 'prog_cls', 'factor_cat', 'mv_concept', 'mv_calc', 'eqm_kc', 'shift_cls', 'colour_ind', 'match', 'trap', 'order']
    }
  ];

  function localDateStr(d) {
    const dt = d || new Date();
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const day = String(dt.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function defaultData() {
    return {
      v: 1,
      xp: 0,
      streakDays: 0,
      lastDate: null,
      studentName: '',
      apps: {}
    };
  }

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultData();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return defaultData();
      return Object.assign(defaultData(), parsed, { apps: parsed.apps || {} });
    } catch (e) {
      return defaultData();
    }
  }

  function saveData(data) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) {}
  }

  function getRankInfo(xp) {
    let cur = RANKS[0];
    let next = RANKS[1] || null;
    for (let i = 0; i < RANKS.length; i++) {
      if (xp >= RANKS[i].xp) {
        cur = RANKS[i];
        next = RANKS[i + 1] || null;
      }
    }
    const pct = next
      ? Math.max(0, Math.min(100, Math.round(((xp - cur.xp) / (next.xp - cur.xp)) * 100)))
      : 100;
    return { lv: cur.lv, title: cur.title, xp: xp, nextXp: next ? next.xp : cur.xp, pct: pct, isMax: !next };
  }

  function updateDailyStreak(data) {
    const today = localDateStr();
    if (data.lastDate === today) return false;
    const yesterday = localDateStr(new Date(Date.now() - 86400000));
    if (data.lastDate === yesterday) data.streakDays = (data.streakDays || 0) + 1;
    else data.streakDays = 1;
    data.lastDate = today;
    return true;
  }

  function checksumCode(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    let n = h >>> 0;
    for (let i = 0; i < 4; i++) {
      out += chars[n % chars.length];
      n = Math.floor(n / chars.length);
    }
    return out;
  }

  function ensureToastStack() {
    let stack = document.getElementById('dseToastStack');
    if (!stack && document.body) {
      stack = document.createElement('div');
      stack.id = 'dseToastStack';
      stack.className = 'dse-toast-stack';
      document.body.appendChild(stack);
    }
    return stack;
  }

  function showToast(msg, variant) {
    const stack = ensureToastStack();
    if (!stack) return;
    const div = document.createElement('div');
    div.className = 'dse-toast' + (variant ? ' toast-' + variant : '');
    div.textContent = msg;
    stack.appendChild(div);
    setTimeout(function () {
      if (div.parentNode) div.parentNode.removeChild(div);
    }, 3400);
  }

  function fireConfetti() {
    try {
      if (!document.body || typeof document.createElement !== 'function') return;
      let canvas = document.getElementById('dseConfettiCanvas');
      if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.id = 'dseConfettiCanvas';
        document.body.appendChild(canvas);
      }
      if (!canvas.getContext) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = window.innerWidth || 900;
      canvas.height = window.innerHeight || 700;
      const colors = ['#22d3ee', '#10b981', '#facc15', '#f43f5e', '#a78bfa', '#38bdf8', '#fb923c'];
      const particles = [];
      for (let i = 0; i < 85; i++) {
        particles.push({
          x: canvas.width * (0.2 + Math.random() * 0.6),
          y: canvas.height * 0.25 + (Math.random() * 40 - 20),
          vx: (Math.random() - 0.5) * 11,
          vy: -Math.random() * 9 - 3,
          size: 5 + Math.random() * 6,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.25,
          color: colors[i % colors.length],
          alpha: 1
        });
      }

      let frame = 0;
      function step() {
        frame++;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let alive = false;
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.28;
          p.rot += p.vr;
          if (frame > 55) p.alpha -= 0.025;
          if (p.alpha > 0 && p.y < canvas.height + 30) {
            alive = true;
            ctx.save();
            ctx.globalAlpha = Math.max(0, p.alpha);
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
            ctx.restore();
          }
        }
        if (alive && frame < 110 && typeof requestAnimationFrame === 'function') {
          requestAnimationFrame(step);
        } else {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      }
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(step);
    } catch (e) {}
  }

  // Runtime state for the currently open app
  let cfg = { appId: '', appTitle: '' };
  let session = { shieldReady: false, shieldEarnedThisRun: false };

  function renderHubBar() {
    const data = loadData();
    const rank = getRankInfo(data.xp);
    let bar = document.getElementById('dseHubBar');
    if (!bar) {
      const shell = document.querySelector('.app-shell');
      if (!shell) return;
      bar = document.createElement('div');
      bar.id = 'dseHubBar';
      bar.className = 'dse-hub-bar';
      shell.insertBefore(bar, shell.firstChild);
    }
    const streakLabel = data.streakDays > 0 ? ('🔥 ' + data.streakDays + 'd') : '🔥 0d';
    bar.innerHTML =
      '<a class="dse-hub-link" href="index.html">← All Topics</a>' +
      '<div class="dse-hub-stats">' +
        '<div class="dse-rank-pill" title="' + rank.xp + ' XP (' + (rank.isMax ? 'Max Rank!' : ('Next rank at ' + rank.nextXp + ' XP')) + ')">' +
          '<span class="dse-rank-lv">Lv.' + rank.lv + '</span>' +
          '<span>' + rank.title + '</span>' +
          '<span class="dse-xp-track"><span class="dse-xp-fill" style="width:' + rank.pct + '%;"></span></span>' +
          '<span class="dse-xp-num">' + rank.xp + ' XP</span>' +
        '</div>' +
        '<div class="dse-daily-pill" title="Daily practice streak">' + streakLabel + '</div>' +
      '</div>';
  }

  function spawnEmojiBurst(isCorrect, streak) {
    try {
      const card = document.getElementById('questionCard');
      if (!card || typeof document.createElement !== 'function') return;
      const emoji = isCorrect ? '✨' : '😭';
      const count = isCorrect ? (streak >= 10 ? 3 : (streak >= 5 ? 2 : 1)) : 1;
      const offsets = count === 1 ? [0] : (count === 2 ? [-18, 14] : [-26, 0, 24]);
      for (let i = 0; i < count; i++) {
        const span = document.createElement('span');
        span.className = 'dse-emoji-burst ' + (isCorrect ? 'is-right' : 'is-wrong') + (i > 0 ? ' is-mini' : '');
        span.textContent = emoji;
        if (span.style) {
          span.style.right = (26 + i * 24) + 'px';
          span.style.top = (20 + (i % 2) * 14) + 'px';
          if (span.style.setProperty) span.style.setProperty('--dx', offsets[i] + 'px');
        }
        card.appendChild(span);
        setTimeout(function () {
          if (span.parentNode) span.parentNode.removeChild(span);
        }, 900);
      }
    } catch (e) {}
  }

  function updateStreakVisuals(streak, mode) {
    const card = document.getElementById('questionCard');
    if (card) {
      card.classList.toggle('dse-streak-hot', streak >= 5 && streak < 10);
      card.classList.toggle('dse-streak-overdrive', streak >= 10);
    }
    const combo = document.getElementById('comboBadge');
    if (combo && streak >= 10) {
      combo.textContent = '⚡ OVERDRIVE x3';
    }
    let shieldEl = document.getElementById('dseShieldBadge');
    if (session.shieldReady && mode !== 'bomb') {
      if (!shieldEl && combo && combo.parentNode) {
        shieldEl = document.createElement('span');
        shieldEl.id = 'dseShieldBadge';
        shieldEl.className = 'dse-shield-pill';
        shieldEl.textContent = '🛡️ Shield Ready';
        combo.parentNode.appendChild(shieldEl);
      }
      if (shieldEl) shieldEl.classList.remove('hidden');
    } else if (shieldEl) {
      shieldEl.classList.add('hidden');
    }
  }

  function renderResultStamp(info, xpEarned, awardedTier, data) {
    const summaryView = document.getElementById('summaryView');
    if (!summaryView) return;
    let stamp = document.getElementById('dseResultStamp');
    if (!stamp) {
      stamp = document.createElement('div');
      stamp.id = 'dseResultStamp';
      const statsEl = summaryView.querySelector('.sum-stats');
      if (statsEl && statsEl.parentNode) {
        statsEl.parentNode.insertBefore(stamp, statsEl.nextSibling);
      } else {
        summaryView.appendChild(stamp);
      }
    }

    const acc = info.total > 0 ? Math.round((info.correct / info.total) * 100) : 0;
    const now = new Date();
    const ts = localDateStr(now) + ' ' +
      String(now.getHours()).padStart(2, '0') + ':' +
      String(now.getMinutes()).padStart(2, '0');
    const code = checksumCode([cfg.appId, info.partLabel || '', info.score, acc, info.total, ts.slice(0, 10)].join('|'));

    let tierText = '✓ PRACTICE COMPLETE';
    let tierCls = '';
    if (awardedTier === 'gold') { tierText = '👑 GOLD FLAWLESS'; tierCls = 'tier-gold'; }
    else if (awardedTier === 'silver') { tierText = '🥈 SILVER MASTERY'; tierCls = 'tier-silver'; }
    else if (awardedTier === 'bronze') { tierText = '🥉 BRONZE CLEARED'; tierCls = 'tier-bronze'; }
    else if (info.boomEnd) { tierText = '💣 DEFUSED ' + info.correct; tierCls = 'tier-bronze'; }

    stamp.className = 'dse-stamp-card' + (awardedTier === 'gold' ? ' stamp-gold' : (awardedTier === 'silver' ? ' stamp-silver' : ''));

    const scopeLabel = (cfg.appTitle || cfg.appId) + (info.partLabel ? ' · ' + info.partLabel : '');
    const modeLabel = info.isRetry ? 'Retry Missed' : (info.mode === 'endless' ? 'Full Set' : info.mode);

    stamp.innerHTML =
      '<div class="dse-stamp-top">' +
        '<span class="dse-stamp-title">📋 Result Stamp (Screenshot / Submit)</span>' +
        '<span class="dse-stamp-tier ' + tierCls + '">' + tierText + '</span>' +
      '</div>' +
      '<div class="dse-stamp-row">' +
        '<input id="dseStudentNameInput" class="dse-student-input" type="text" placeholder="Student Name / Class (optional)" />' +
        '<span class="dse-stamp-xp">+' + xpEarned + ' XP</span>' +
      '</div>' +
      '<div class="dse-stamp-meta">' +
        '<span>' + scopeLabel + ' (' + modeLabel + ') • ' + acc + '% • Score ' + info.score + '</span>' +
        '<span>' + ts + ' • Code <strong class="dse-stamp-code">' + code + '</strong></span>' +
        '<button id="dseCopyStampBtn" type="button" class="dse-copy-btn">Copy Result</button>' +
      '</div>';

    const nameInput = document.getElementById('dseStudentNameInput');
    if (nameInput) {
      nameInput.value = data.studentName || '';
      nameInput.addEventListener('input', function () {
        const d = loadData();
        d.studentName = nameInput.value.trim();
        saveData(d);
      });
    }

    const copyBtn = document.getElementById('dseCopyStampBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        const student = (nameInput && nameInput.value.trim()) ? ('[' + nameInput.value.trim() + '] ') : '';
        const text = student + scopeLabel + ' (' + modeLabel + ') — ' + tierText + ' | Score: ' + info.score + ' | Accuracy: ' + acc + '% (' + info.correct + '/' + info.total + ') | Best Streak: ' + info.bestStreak + ' | ' + ts + ' | Code: ' + code;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            copyBtn.textContent = '✓ Copied!';
            setTimeout(function () { copyBtn.textContent = 'Copy Result'; }, 1800);
          }).catch(function () {});
        }
      });
    }
  }

  function decorateDecks(containerEl, appIdOverride) {
    if (!containerEl) return;
    const appId = appIdOverride || cfg.appId;
    const data = loadData();
    const appRec = (data.apps && data.apps[appId]) || {};
    const decks = appRec.decks || {};
    const items = containerEl.querySelectorAll('[data-deck-id]');
    for (let i = 0; i < items.length; i++) {
      const node = items[i];
      const deckId = node.getAttribute('data-deck-id');
      const rec = decks[deckId];
      const existing = node.querySelector('.dse-deck-badge');
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      if (!rec || !rec.tier || rec.tier === 'none') continue;
      const badge = document.createElement('span');
      badge.className = 'dse-deck-badge tier-' + rec.tier;
      badge.textContent = rec.tier === 'gold' ? '👑 Gold' : (rec.tier === 'silver' ? '🥈 ' + rec.bestAcc + '%' : '🥉 Done');
      const topRow = node.querySelector('.cat-top') || node;
      topRow.appendChild(badge);
    }
  }

  window.DSERewards = {
    APP_CATALOG: APP_CATALOG,
    RANKS: RANKS,
    loadData: loadData,
    saveData: saveData,
    getRankInfo: getRankInfo,
    fireConfetti: fireConfetti,
    showToast: showToast,

    init: function (options) {
      cfg = Object.assign({ appId: '', appTitle: '' }, options || {});
      renderHubBar();
    },

    decorateDecks: decorateDecks,

    onGameStart: function (info) {
      session.shieldReady = false;
      session.shieldEarnedThisRun = false;
      updateStreakVisuals(0, info && info.mode);
    },

    onAnswer: function (info) {
      const mode = info.mode || 'endless';
      spawnEmojiBurst(!!info.correct, info.streak || 0);
      if (info.correct) {
        if (info.streak === 10 && mode !== 'bomb' && !session.shieldEarnedThisRun) {
          session.shieldReady = true;
          session.shieldEarnedThisRun = true;
          showToast('⚡ OVERDRIVE! Streak Shield 🛡️ earned (absorbs 1 mistake)', 'shield');
        }
        updateStreakVisuals(info.streak, mode);
        return { shieldUsed: false };
      } else {
        if (session.shieldReady && mode !== 'bomb') {
          session.shieldReady = false;
          showToast('🛡️ Streak Shield saved your streak!', 'shield');
          updateStreakVisuals(info.streak, mode);
          return { shieldUsed: true };
        }
        updateStreakVisuals(0, mode);
        return { shieldUsed: false };
      }
    },

    onGameEnd: function (info) {
      updateStreakVisuals(0, info.mode);
      const data = loadData();
      const prevRank = getRankInfo(data.xp);

      const correct = info.correct || 0;
      const total = info.total || 0;
      const acc = total > 0 ? Math.round((correct / total) * 100) : 0;

      // Compute XP: rewards accuracy, completion, and Retry Missed fixes!
      let xpEarned = correct * 5;
      if (info.isRetry && correct > 0) xpEarned += correct * 5; // 2x bounty for conquering missed cards
      if (info.completedSet && total > 0) xpEarned += 25;
      if (acc === 100 && (info.completedSet || total >= 8) && !info.boomEnd) xpEarned += 40;
      else if (acc >= 85 && total >= 5) xpEarned += 15;
      if (info.mode === 'bomb' && correct >= 10) xpEarned += 30;

      if (total > 0) {
        data.xp = (data.xp || 0) + xpEarned;
        updateDailyStreak(data);
      }

      if (!data.apps[cfg.appId]) {
        data.apps[cfg.appId] = { rounds: 0, totalCorrect: 0, totalAnswered: 0, decks: {} };
      }
      const appRec = data.apps[cfg.appId];
      if (total > 0) {
        appRec.rounds = (appRec.rounds || 0) + 1;
        appRec.totalCorrect = (appRec.totalCorrect || 0) + correct;
        appRec.totalAnswered = (appRec.totalAnswered || 0) + total;
      }

      // Determine tier earned in this run
      let earnedTier = 'none';
      if (!info.isRetry && !info.boomEnd && total > 0) {
        if (acc === 100 && (info.completedSet || total >= 10)) earnedTier = 'gold';
        else if (acc >= 85 && (info.completedSet || total >= 5)) earnedTier = 'silver';
        else if (acc >= 50 && (info.completedSet || total >= 4)) earnedTier = 'bronze';
      }

      let newlyGold = false;
      const deckIds = Array.isArray(info.decks) ? info.decks : [];
      if (earnedTier !== 'none' && deckIds.length > 0) {
        deckIds.forEach(function (dId) {
          const prev = appRec.decks[dId] || { tier: 'none', bestAcc: 0 };
          const upgraded = TIER_ORDER[earnedTier] > TIER_ORDER[prev.tier || 'none'];
          if (upgraded && earnedTier === 'gold') newlyGold = true;
          appRec.decks[dId] = {
            tier: upgraded ? earnedTier : (prev.tier || 'none'),
            bestAcc: Math.max(prev.bestAcc || 0, acc)
          };
        });
      }

      saveData(data);
      renderHubBar();

      const newRank = getRankInfo(data.xp);
      const leveledUp = newRank.lv > prevRank.lv;

      if (leveledUp) {
        showToast('⬆ LEVEL UP! Lv.' + newRank.lv + ' ' + newRank.title + '!', 'level');
      }
      if (newlyGold) {
        showToast('👑 GOLD CROWN unlocked! Flawless mastery!', 'gold');
      }
      if (leveledUp || newlyGold || (earnedTier === 'gold' && total >= 4)) {
        fireConfetti();
      }

      renderResultStamp(info, xpEarned, earnedTier, data);
    },

    exportCode: function () {
      const json = JSON.stringify(loadData());
      try { return btoa(unescape(encodeURIComponent(json))); } catch (e) { return ''; }
    },

    importCode: function (code) {
      try {
        const json = decodeURIComponent(escape(atob(String(code || '').trim())));
        const parsed = JSON.parse(json);
        if (!parsed || typeof parsed.xp !== 'number' || typeof parsed.apps !== 'object') return false;
        saveData(Object.assign(defaultData(), parsed));
        renderHubBar();
        return true;
      } catch (e) { return false; }
    },

    resetAll: function () {
      saveData(defaultData());
      renderHubBar();
    }
  };
})();
