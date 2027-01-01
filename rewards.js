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
    },
    {
      id: 'carbon-compounds',
      book: '4B · Ch 42–46',
      title: 'Chemistry of Carbon Compounds',
      subtitle: 'Homologous Series, Isomerism, Functional Group Reactions, Reflux & Aspirin/Polymers',
      file: 'carbon-compounds.html',
      icon: '⌬',
      accent: '#10b981',
      deckIds: ['series_props', 'iso_cls', 'iso_mc', 'reagents', 'lab_prep', 'substances', 'match', 'trap', 'order']
    },
    {
      id: 'patterns-chemical-world',
      book: '4B · Ch 47–49',
      title: 'Patterns in the Chemical World',
      subtitle: 'Periodic Trends (Li → Ar), Period 3 Oxides & Transition Metal Colours, States & Catalysts',
      file: 'patterns-chemical-world.html',
      icon: '🌈',
      accent: '#38bdf8',
      deckIds: ['p3_trends', 'struct_cls', 'oxide_cls', 'oxides_mc', 'tm_mc', 'match', 'trap', 'order']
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
  let session = {
    shieldReady: false,
    shieldEarnedThisRun: false,
    mode: 'endless',
    history: [],
    prevIndex: -1,
    prevModalOpen: false,
    listenersBound: false
  };

  // Teacher email (base64-encoded so basic HTML scrapers don't harvest it)
  function getTeacherEmail() {
    try { return atob('bWFyY3VzdGhlZHNldHV0b3JAZ21haWwuY29t'); }
    catch (e) { return 'marcusthedsetutor@gmail.com'; }
  }

  function toSubUnicode(str) {
    const map = { '0':'₀','1':'₁','2':'₂','3':'₃','4':'₄','5':'₅','6':'₆','7':'₇','8':'₈','9':'₉','+':'₊','-':'₋','−':'₋' };
    return String(str).replace(/[0-9+\-−]/g, function (c) { return map[c] || c; });
  }

  function toSupUnicode(str) {
    const map = { '0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','+':'⁺','-':'⁻','−':'⁻' };
    return String(str).replace(/[0-9+\-−]/g, function (c) { return map[c] || c; });
  }

  function htmlToPlainText(html) {
    if (!html) return '';
    let s = String(html);
    s = s.replace(/<svg[\s\S]*?<\/svg>/gi, ' ');
    s = s.replace(/<sub[^>]*>([\s\S]*?)<\/sub>/gi, function (_, inner) { return toSubUnicode(inner.replace(/<[^>]+>/g, '')); });
    s = s.replace(/<sup[^>]*>([\s\S]*?)<\/sup>/gi, function (_, inner) { return toSupUnicode(inner.replace(/<[^>]+>/g, '')); });
    s = s.replace(/<br\s*\/?>/gi, '\n');
    s = s.replace(/<\/(div|p|li|tr)>/gi, '\n');
    s = s.replace(/<[^>]+>/g, '');
    s = s.replace(/&nbsp;/g, ' ')
         .replace(/&amp;/g, '&')
         .replace(/&lt;/g, '<')
         .replace(/&gt;/g, '>')
         .replace(/&quot;/g, '"')
         .replace(/&#39;/g, "'");
    return s.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').replace(/[ \t]{2,}/g, ' ').trim();
  }

  function copyTextSafe(text, onDone) {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).then(function () {
          if (onDone) onDone(true);
        }).catch(function () {
          fallbackCopy(text, onDone);
        });
        return;
      }
    } catch (e) {}
    fallbackCopy(text, onDone);
  }

  function fallbackCopy(text, onDone) {
    let ok = false;
    try {
      if (document.body && typeof document.createElement === 'function') {
        const ta = document.createElement('textarea');
        ta.value = text;
        if (ta.style) { ta.style.position = 'fixed'; ta.style.opacity = '0'; ta.style.left = '-9999px'; }
        document.body.appendChild(ta);
        if (typeof ta.select === 'function') ta.select();
        if (typeof document.execCommand === 'function') ok = !!document.execCommand('copy');
        if (ta.parentNode) ta.parentNode.removeChild(ta);
      }
    } catch (e) {}
    if (onDone) onDone(ok);
  }

  function buildPlainQuestionBlock(entry) {
    const lines = [];
    lines.push('[HKDSE Chemistry — ' + (cfg.appTitle || 'Revision Drill') + ']');
    const topicLine = entry.badge + (entry.scope ? (' (' + entry.scope + ')') : '');
    if (topicLine) lines.push('Topic: ' + topicLine);
    lines.push('Question: ' + (entry.promptText || '(See diagram in app)'));
    if (entry.userAnswer) lines.push('My Answer: ' + entry.userAnswer + (entry.isCorrect ? ' (Correct)' : ' (Incorrect)'));
    if (entry.answerText) lines.push('Correct Answer: ' + entry.answerText);
    if (entry.factText) lines.push('Explanation: ' + entry.factText);
    return lines.join('\n');
  }

  function buildGeminiPrompt(entry) {
    return (
      'I am studying HKDSE Chemistry (' + (cfg.appTitle || 'Self-Revision') + '). ' +
      'Please explain this question clearly and concisely, staying strictly within the HKDSE Chemistry syllabus (avoid university-level mechanisms or out-of-syllabus terms).\n\n' +
      buildPlainQuestionBlock(entry) +
      '\n\nPlease explain why the correct answer is right' +
      (entry.isCorrect ? ' and give a quick memory tip.' : ', why my answer was wrong, and give a quick memory tip.')
    );
  }

  function buildGmailComposeUrl(entry) {
    const email = getTeacherEmail();
    const subject = '[HKDSE Chem Q] ' + (cfg.appTitle || 'Chemistry') + (entry.badge ? (' — ' + entry.badge) : '');
    let body =
      'Hi Marcus,\n\n' +
      'I am confused about this question from the HKDSE Chemistry revision app:\n\n' +
      buildPlainQuestionBlock(entry) +
      '\n\nMy question:\n(Write what you are unsure about here)\n';
    if (body.length > 1450) body = body.slice(0, 1400) + '\n...\n\nMy question:\n';
    return 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(email) +
      '&su=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);
  }

  function buildHelpBarElement(entry) {
    const bar = document.createElement('div');
    bar.className = 'dse-help-bar';

    const lbl = document.createElement('span');
    lbl.className = 'dse-help-label';
    lbl.textContent = 'Confused?';
    bar.appendChild(lbl);

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'dse-help-btn';
    copyBtn.textContent = '📋 Copy Question';
    copyBtn.addEventListener('click', function (e) {
      if (e && e.stopPropagation) e.stopPropagation();
      copyTextSafe(buildPlainQuestionBlock(entry), function () {
        copyBtn.textContent = '✓ Copied!';
        showToast('📋 Question copied to clipboard!', 'shield');
        setTimeout(function () { copyBtn.textContent = '📋 Copy Question'; }, 1800);
      });
    });

    const gemBtn = document.createElement('button');
    gemBtn.type = 'button';
    gemBtn.className = 'dse-help-btn btn-gemini';
    gemBtn.textContent = '✨ Ask Gemini';
    gemBtn.addEventListener('click', function (e) {
      if (e && e.stopPropagation) e.stopPropagation();
      copyTextSafe(buildGeminiPrompt(entry), function () {
        showToast('✨ Prompt copied! Press Ctrl+V in Gemini', 'level');
      });
      try { if (typeof window.open === 'function') window.open('https://gemini.google.com/app', '_blank', 'noopener'); } catch (err) {}
    });

    const teachBtn = document.createElement('button');
    teachBtn.type = 'button';
    teachBtn.className = 'dse-help-btn btn-teacher';
    teachBtn.textContent = '✉️ Ask Teacher';
    teachBtn.addEventListener('click', function (e) {
      if (e && e.stopPropagation) e.stopPropagation();
      copyTextSafe(buildPlainQuestionBlock(entry), function () {
        showToast('✉️ Opening Gmail (question also copied)', 'gold');
      });
      try { if (typeof window.open === 'function') window.open(buildGmailComposeUrl(entry), '_blank', 'noopener'); } catch (err) {}
    });

    bar.appendChild(copyBtn);
    bar.appendChild(gemBtn);
    bar.appendChild(teachBtn);
    return bar;
  }

  function isHelpAllowedMode(mode) {
    return mode !== 'bomb' && mode !== 'timed-60';
  }

  function renderFeedbackHelpBar(entry) {
    const fb = document.getElementById('feedbackBox');
    if (!fb) return;
    const old = fb.querySelector ? fb.querySelector('.dse-help-bar') : null;
    if (old && old.parentNode) old.parentNode.removeChild(old);
    if (!isHelpAllowedMode(session.mode) || !entry) return;
    fb.appendChild(buildHelpBarElement(entry));
  }

  function clearFeedbackHelpBar() {
    const fb = document.getElementById('feedbackBox');
    if (!fb) return;
    const old = fb.querySelector ? fb.querySelector('.dse-help-bar') : null;
    if (old && old.parentNode) old.parentNode.removeChild(old);
  }

  function extractSelectedMcLabel(btn) {
    if (!btn) return '';
    const html = btn.innerHTML || '';
    const withoutKey = html.replace(/<span[^>]*class="mc-key"[^>]*>[\s\S]*?<\/span>/gi, '');
    const withoutSub = withoutKey.replace(/<span[^>]*class="mc-sub"[^>]*>[\s\S]*?<\/span>/gi, '');
    return htmlToPlainText(withoutSub);
  }

  function captureAnsweredCard(isCorrect) {
    try {
      const fb = document.getElementById('feedbackBox');
      if (!fb || (fb.classList && fb.classList.contains('hidden'))) return;
      const badgeEl = document.getElementById('questionBadge');
      const scopeEl = document.getElementById('questionFamily') || document.getElementById('questionSubBadge');
      const leadEl = document.getElementById('promptLead');
      const promptEl = document.getElementById('promptCard') || document.getElementById('promptStage');
      const lblEl = document.getElementById('feedbackLabel');
      const ansEl = document.getElementById('feedbackAnswer');
      const factEl = document.getElementById('feedbackFact');

      let userAns = '';
      const mcArea = document.getElementById('mcArea');
      if (mcArea && mcArea.querySelector) {
        const pickedWrong = mcArea.querySelector('.mc-btn.wrong');
        const pickedRight = mcArea.querySelector('.mc-btn.correct');
        if (pickedWrong) userAns = extractSelectedMcLabel(pickedWrong);
        else if (isCorrect && pickedRight) userAns = extractSelectedMcLabel(pickedRight);
      }
      if (!userAns) {
        const ansIn = document.getElementById('answerInput');
        if (ansIn && ansIn.value && String(ansIn.value).trim()) userAns = String(ansIn.value).trim();
      }
      if (!userAns) {
        userAns = isCorrect ? 'Answered correctly' : 'Incorrect / Gave up';
      }

      const promptHTML = promptEl ? (promptEl.innerHTML || '') : '';
      const answerHTML = ansEl ? (ansEl.innerHTML || '') : '';
      const factHTML = factEl ? (factEl.innerHTML || '') : '';

      const entry = {
        num: session.history.length + 1,
        isCorrect: !!isCorrect,
        badge: badgeEl ? String(badgeEl.textContent || '').trim() : '',
        scope: scopeEl ? String(scopeEl.textContent || '').trim() : '',
        lead: leadEl ? String(leadEl.textContent || '').trim() : '',
        promptHTML: promptHTML,
        promptText: htmlToPlainText(promptHTML),
        userAnswer: userAns,
        feedbackLabel: lblEl ? String(lblEl.textContent || '').trim() : 'Correct answer:',
        answerHTML: answerHTML,
        answerText: htmlToPlainText(answerHTML),
        factHTML: factHTML,
        factText: htmlToPlainText(factHTML)
      };

      session.history.push(entry);
      renderFeedbackHelpBar(entry);
      updatePrevButton();
    } catch (e) {}
  }

  function getLatestPrevIndex() {
    if (!isHelpAllowedMode(session.mode)) return -1;
    const fb = document.getElementById('feedbackBox');
    const fbVisible = !!(fb && fb.classList && !fb.classList.contains('hidden'));
    return fbVisible ? (session.history.length - 2) : (session.history.length - 1);
  }

  function ensurePrevButton() {
    let btn = document.getElementById('dsePrevBtn');
    if (btn) return btn;
    const finishBtn = document.getElementById('finishNowBtn');
    if (!finishBtn || !finishBtn.parentNode) return null;
    btn = document.createElement('button');
    btn.id = 'dsePrevBtn';
    btn.type = 'button';
    btn.className = 'dse-prev-btn';
    btn.textContent = '← Previous';
    btn.disabled = true;
    btn.addEventListener('click', function () {
      const idx = getLatestPrevIndex();
      if (idx >= 0) openPrevModal(idx);
    });
    finishBtn.parentNode.insertBefore(btn, finishBtn);
    return btn;
  }

  function updatePrevButton() {
    const btn = ensurePrevButton();
    if (!btn) return;
    const allowed = isHelpAllowedMode(session.mode);
    if (btn.classList) btn.classList.toggle('hidden', !allowed);
    const maxIdx = getLatestPrevIndex();
    btn.disabled = !allowed || maxIdx < 0;
    btn.textContent = (allowed && maxIdx >= 0) ? ('← Previous (' + (maxIdx + 1) + ')') : '← Previous';
  }

  function closePrevModal() {
    session.prevModalOpen = false;
    const bd = document.getElementById('dsePrevBackdrop');
    if (bd && bd.parentNode) bd.parentNode.removeChild(bd);
  }

  function openPrevModal(idx) {
    const maxIdx = getLatestPrevIndex();
    if (idx < 0 || idx > maxIdx || !session.history[idx]) return;
    session.prevIndex = idx;
    session.prevModalOpen = true;
    const entry = session.history[idx];

    closePrevModal();
    session.prevModalOpen = true;

    const bd = document.createElement('div');
    bd.id = 'dsePrevBackdrop';
    bd.className = 'dse-prev-backdrop';
    bd.addEventListener('click', function (e) {
      if (e && e.target === bd) closePrevModal();
    });

    const modal = document.createElement('div');
    modal.className = 'dse-prev-modal';

    // Header
    const head = document.createElement('div');
    head.className = 'dse-prev-head';
    const headLeft = document.createElement('div');
    headLeft.className = 'dse-prev-head-left';

    const tag = document.createElement('span');
    tag.className = 'dse-prev-tag';
    tag.textContent = 'Review · Q' + (idx + 1) + ' of ' + (maxIdx + 1);
    const st = document.createElement('span');
    st.className = 'dse-prev-status ' + (entry.isCorrect ? 'is-ok' : 'is-bad');
    st.textContent = entry.isCorrect ? '✓ Correct' : '✕ Missed';
    headLeft.appendChild(tag);
    headLeft.appendChild(st);

    const retBtn = document.createElement('button');
    retBtn.type = 'button';
    retBtn.className = 'dse-prev-return';
    retBtn.textContent = 'Return to Current →';
    retBtn.addEventListener('click', closePrevModal);

    head.appendChild(headLeft);
    head.appendChild(retBtn);
    modal.appendChild(head);

    // Meta line
    if (entry.badge || entry.scope) {
      const meta = document.createElement('div');
      meta.className = 'dse-prev-meta';
      meta.textContent = entry.badge + (entry.scope ? (' · ' + entry.scope) : '');
      modal.appendChild(meta);
    }

    // Prompt card (preserves SVG diagrams!)
    const promptBox = document.createElement('div');
    promptBox.className = 'dse-prev-prompt';
    promptBox.innerHTML = (entry.lead ? ('<div class="dse-prev-lead">' + entry.lead.replace(/</g, '&lt;') + '</div>') : '') + entry.promptHTML;
    modal.appendChild(promptBox);

    // Answer & Explanation box (preserves explanation SVG diagrams!)
    const ansBox = document.createElement('div');
    ansBox.className = 'dse-prev-answer-box' + (entry.isCorrect ? '' : ' was-wrong');
    ansBox.innerHTML =
      '<div class="dse-prev-row"><strong>Your answer:</strong><span>' + String(entry.userAnswer || '').replace(/</g, '&lt;') + '</span></div>' +
      '<div class="dse-prev-row"><strong>' + String(entry.feedbackLabel || 'Correct answer:').replace(/</g, '&lt;') + '</strong><span>' + entry.answerHTML + '</span></div>' +
      (entry.factHTML ? ('<div class="dse-prev-fact">' + entry.factHTML + '</div>') : '');
    ansBox.appendChild(buildHelpBarElement(entry));
    modal.appendChild(ansBox);

    // Bottom navigation (Older / Newer / Return)
    const nav = document.createElement('div');
    nav.className = 'dse-prev-nav';
    const olderBtn = document.createElement('button');
    olderBtn.type = 'button';
    olderBtn.className = 'dse-prev-nav-btn';
    olderBtn.textContent = '← Older';
    olderBtn.disabled = idx <= 0;
    olderBtn.addEventListener('click', function () { openPrevModal(idx - 1); });

    const newerBtn = document.createElement('button');
    newerBtn.type = 'button';
    newerBtn.className = 'dse-prev-nav-btn';
    newerBtn.textContent = 'Newer →';
    newerBtn.disabled = idx >= maxIdx;
    newerBtn.addEventListener('click', function () { openPrevModal(idx + 1); });

    const retBtn2 = document.createElement('button');
    retBtn2.type = 'button';
    retBtn2.className = 'dse-prev-return';
    retBtn2.textContent = 'Return to Current →';
    retBtn2.addEventListener('click', closePrevModal);

    nav.appendChild(olderBtn);
    nav.appendChild(newerBtn);
    nav.appendChild(retBtn2);
    modal.appendChild(nav);

    bd.appendChild(modal);
    if (document.body) document.body.appendChild(bd);
  }

  function bindGlobalHelperListeners() {
    if (session.listenersBound) return;
    session.listenersBound = true;
    const nextBtn = document.getElementById('nextBtn');
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        closePrevModal();
        clearFeedbackHelpBar();
        setTimeout(updatePrevButton, 20);
      });
    }
    ['quitBtn', 'quizQuitBtn', 'finishNowBtn'].forEach(function (id) {
      const b = document.getElementById(id);
      if (b) b.addEventListener('click', closePrevModal);
    });
    if (typeof document.addEventListener === 'function') {
      document.addEventListener('keydown', function (e) {
        if (session.prevModalOpen) {
          if (e.key === 'Escape') {
            if (e.preventDefault) e.preventDefault();
            if (e.stopImmediatePropagation) e.stopImmediatePropagation();
            closePrevModal();
            return;
          }
          if (e.key === 'ArrowLeft' && session.prevIndex > 0) {
            if (e.preventDefault) e.preventDefault();
            openPrevModal(session.prevIndex - 1);
            return;
          }
          if (e.key === 'ArrowRight' && session.prevIndex < getLatestPrevIndex()) {
            if (e.preventDefault) e.preventDefault();
            openPrevModal(session.prevIndex + 1);
            return;
          }
          if (e.key === 'Enter' || /^[1-9]$/.test(e.key)) {
            if (e.preventDefault) e.preventDefault();
            if (e.stopImmediatePropagation) e.stopImmediatePropagation();
            return;
          }
        } else if (e.key === 'Enter') {
          setTimeout(updatePrevButton, 25);
        }
      }, true);
    }
  }

  function renderDisclaimer() {
    try {
      if (document.getElementById('dseDisclaimer')) return;
      const host = document.querySelector('.app-shell') || document.querySelector('.shell');
      if (!host) return;
      const box = document.createElement('div');
      box.id = 'dseDisclaimer';
      box.className = 'dse-disclaimer';
      box.innerHTML =
        '<strong>Disclaimer:</strong> Questions are generated based on the <strong>Aristo HKDSE Chemistry</strong> textbook and reviewed by Marcus. ';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dse-disclaimer-link';
      btn.textContent = 'Ask me for anything else ↗';
      btn.addEventListener('click', function () {
        const email = getTeacherEmail();
        const subj = '[HKDSE Chem] Question / Feedback' + (cfg.appTitle ? (' — ' + cfg.appTitle) : '');
        const body = 'Hi Marcus,\n\nI have a question / suggestion regarding the HKDSE Chemistry revision app:\n\n';
        const url = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(email) +
          '&su=' + encodeURIComponent(subj) +
          '&body=' + encodeURIComponent(body);
        try { if (typeof window.open === 'function') window.open(url, '_blank', 'noopener'); } catch (e) {}
      });
      box.appendChild(btn);
      host.appendChild(box);
    } catch (e) {}
  }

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
      renderDisclaimer();
      ensurePrevButton();
      bindGlobalHelperListeners();
    },

    decorateDecks: decorateDecks,

    onGameStart: function (info) {
      session.shieldReady = false;
      session.shieldEarnedThisRun = false;
      session.mode = (info && info.mode) || 'endless';
      session.history = [];
      session.prevIndex = -1;
      closePrevModal();
      clearFeedbackHelpBar();
      updatePrevButton();
      updateStreakVisuals(0, session.mode);
    },

    onAnswer: function (info) {
      const mode = info.mode || 'endless';
      session.mode = mode;
      spawnEmojiBurst(!!info.correct, info.streak || 0);
      if (mode !== 'bomb') {
        setTimeout(function () { captureAnsweredCard(!!info.correct); }, 0);
      }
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
      closePrevModal();
      clearFeedbackHelpBar();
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
    },

    // Exposed helpers for testing & inspection
    _helpers: {
      htmlToPlainText: htmlToPlainText,
      buildPlainQuestionBlock: buildPlainQuestionBlock,
      buildGeminiPrompt: buildGeminiPrompt,
      buildGmailComposeUrl: buildGmailComposeUrl,
      getTeacherEmail: getTeacherEmail,
      getHistory: function () { return session.history.slice(); },
      openPrevModal: openPrevModal,
      closePrevModal: closePrevModal,
      renderDisclaimer: renderDisclaimer
    }
  };

  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    document.addEventListener('DOMContentLoaded', renderDisclaimer);
  }
})();
