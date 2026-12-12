(() => {
  // Генерация фоновых пузырей
  const bgLandscape = document.getElementById('bgLandscape');
  for (let i = 0; i < 14; i++) {
    const b = document.createElement('div');
    b.className = 'bg-soap-bubble';
    const size = 14 + Math.random() * 34;
    b.style.width = size + 'px';
    b.style.height = size + 'px';
    b.style.left = Math.random() * 100 + 'vw';
    b.style.animationDuration = (12 + Math.random() * 16) + 's';
    b.style.animationDelay = (-Math.random() * 20) + 's';
    bgLandscape.appendChild(b);
  }

  // Подписи аквариума
  const CAPTIONS = [
    "Аккуратно надуваем твои огромные ...",
    "Не дай им переполнить твою ды...",
    "Главное — не лопнуть от ...",
    "Твои мокрые скользкие ...",
    "Осторожно, сейчас как брызнет прямо в...",
    "Потри посильнее, чтобы она пошла из...",
    "Какой у тебя большой и упругий ш...",
    "Не суй слишком глубоко в эту ...",
    "Сейчас как надую тебе полную...",
    "Лопай их нежно, пока не кончилась..."
  ];

  function setRandomCaption() {
    const el = document.getElementById('aquariumCaption');
    el.textContent = CAPTIONS[Math.floor(Math.random() * CAPTIONS.length)];
  }
  setRandomCaption();

  // Звук
  let soundEnabled = true;
  let audioCtx = null;

  function initAudio() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
  }

  function playFlashPop(tier = 0, isMerge = false) {
    if (!soundEnabled) return;
    initAudio();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    if (isMerge) {
      const baseFreq = 320 + tier * 55;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.85, now + 0.11);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.06);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.075);
    }
  }

  function playXpNotify() {
    if (!soundEnabled) return;
    initAudio();
    const now = audioCtx.currentTime;
    const notes = [587.33, 880];
    notes.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);
      gain.gain.setValueAtTime(0.11, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.35);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.36);
    });
  }

  function playXpError() {
    if (!soundEnabled) return;
    initAudio();
    const now = audioCtx.currentTime;
    const errNotes = [155.56, 116.54];
    errNotes.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);
      gain.gain.setValueAtTime(0.14, now + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.28);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.3);
    });
  }

  // Типы пузырей
  const BUBBLE_TYPES = [
    { r: 15,  color: [135, 195, 245], pts: 10 },
    { r: 21,  color: [130, 215, 200], pts: 25 },
    { r: 28,  color: [175, 160, 235], pts: 50 },
    { r: 35,  color: [230, 155, 185], pts: 100 },
    { r: 43,  color: [240, 180, 145], pts: 200 },
    { r: 52,  color: [150, 205, 165], pts: 400 },
    { r: 62,  color: [140, 175, 235], pts: 800 },
    { r: 73,  color: [215, 150, 210], pts: 1500 },
    { r: 85,  color: [135, 210, 225], pts: 3000 },
    { r: 98,  color: [235, 200, 130], pts: 6000 }
  ];

  // Достижения
  const ACHIEVEMENTS = [
    { id: 'm1', title: 'Первый чпок', desc: 'Соедини 2 пузыря', check: s => s.merges >= 1 },
    { id: 'm10', title: 'Мыльный новичок', desc: 'Сделай 10 слияний', check: s => s.merges >= 10 },
    { id: 'm30', title: 'Любитель потереть', desc: 'Сделай 30 слияний', check: s => s.merges >= 30 },
    { id: 'm75', title: 'Пена изо рта', desc: 'Сделай 75 слияний', check: s => s.merges >= 75 },
    { id: 'm150', title: 'Мастер мыльных дел', desc: 'Сделай 150 слияний', check: s => s.merges >= 150 },
    { id: 'm300', title: 'Повелитель шампуня', desc: 'Сделай 300 слияний', check: s => s.merges >= 300 },
    { id: 'm500', title: 'Хватит уже дуть!', desc: 'Сделай 500 слияний', check: s => s.merges >= 500 },
    { id: 's500', title: 'Мелочь, а приятно', desc: 'Набери 500 очков', check: s => s.score >= 500 },
    { id: 's1k', title: 'Первая тысяча', desc: 'Набери 1 000 очков', check: s => s.score >= 1000 },
    { id: 's2k', title: 'Двухтысячный пупсик', desc: 'Набери 2 000 очков', check: s => s.score >= 2000 },
    { id: 's5k', title: 'Уже не стыдно показать', desc: 'Набери 5 000 очков', check: s => s.score >= 5000 },
    { id: 's10k', title: 'Десяточка в кармане', desc: 'Набери 10 000 очков', check: s => s.score >= 10000 },
    { id: 's20k', title: 'Мыльный магнат', desc: 'Набери 20 000 очков', check: s => s.score >= 20000 },
    { id: 's35k', title: 'Руки ещё не устали?', desc: 'Набери 35 000 очков', check: s => s.score >= 35000 },
    { id: 's50k', title: 'Полтинник надул', desc: 'Набери 50 000 очков', check: s => s.score >= 50000 },
    { id: 's75k', title: 'Почти легенда двора', desc: 'Набери 75 000 очков', check: s => s.score >= 75000 },
    { id: 's100k', title: 'Сотка! Иди потрогай траву', desc: 'Набери 100 000 очков', check: s => s.score >= 100000 },
    { id: 't30', title: 'Быстрый старт', desc: 'Продержись 30 секунд', check: s => s.time >= 30 },
    { id: 't60', title: 'Минутка удовольствия', desc: 'Продержись 1 минуту', check: s => s.time >= 60 },
    { id: 't180', title: 'Залип всерьёз', desc: 'Продержись 3 минуты', check: s => s.time >= 180 },
    { id: 't300', title: 'Пять минут — полёт нормальный', desc: 'Продержись 5 минут', check: s => s.time >= 300 },
    { id: 't600', title: 'Тебе точно нечего делать?', desc: 'Продержись 10 минут', check: s => s.time >= 600 },
    { id: 't900', title: 'Ветеран Windows XP', desc: 'Продержись 15 минут', check: s => s.time >= 900 },
    { id: 't1200', title: 'Живёшь в аквариуме', desc: 'Продержись 20 минут', check: s => s.time >= 1200 },
    { id: 'tier3', title: 'Лавандовое настроение', desc: 'Создай пузырь 4-го размера', check: s => s.maxTier >= 3 },
    { id: 'tier5', title: 'Солидный размерчик', desc: 'Создай пузырь 6-го размера', check: s => s.maxTier >= 5 },
    { id: 'tier7', title: 'Ого, какой здоровый!', desc: 'Создай пузырь 8-го размера', check: s => s.maxTier >= 7 },
    { id: 'tier8', title: 'Почти предел ёмкости', desc: 'Создай пузырь 9-го размера', check: s => s.maxTier >= 8 },
    { id: 'tier9', title: 'Царь-пузырь!', desc: 'Создай максимальный пузырь', check: s => s.maxTier >= 9 },
    { id: 'joker1', title: 'Радужный приход', desc: 'Активируй Радужного джокера', check: s => s.jokers >= 1 },
    { id: 'joker3', title: 'Любимец радуги', desc: 'Активируй 3 Радужных джокера', check: s => s.jokers >= 3 },
    { id: 'joker7', title: 'Единорог одобряет', desc: 'Активируй 7 Радужных джокеров', check: s => s.jokers >= 7 },
    { id: 'combo2', title: 'Двойной шлёп', desc: 'Сделай комбо x2', check: s => s.maxCombo >= 2 },
    { id: 'combo3', title: 'Тройной засос', desc: 'Сделай комбо x3', check: s => s.maxCombo >= 3 },
    { id: 'combo5', title: 'Цепная реакция', desc: 'Сделай комбо x5', check: s => s.maxCombo >= 5 },
    { id: 'drops20', title: 'Капелька за капелькой', desc: 'Брось 20 пузырей', check: s => s.drops >= 20 },
    { id: 'drops100', title: 'Пулемёт мыльный', desc: 'Брось 100 пузырей', check: s => s.drops >= 100 },
    { id: 'drops250', title: 'Неудержимый надуватель', desc: 'Брось 250 пузырей', check: s => s.drops >= 250 },
    { id: 'go1', title: 'Перелилось через край', desc: 'Проиграй первый раз', check: s => s.losses >= 1 },
    { id: 'go5', title: 'Упорный пузырист', desc: 'Сыграй 5 партий', check: s => s.losses >= 5 }
  ];

  // Сохранение
  const STORAGE_KEY = 'bubble_merge_xp_save_v1';
  let savedData = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  let bestScore = savedData.bestScore || 0;
  let unlockedAch = new Set(savedData.unlockedAch || []);
  let leaderboard = savedData.leaderboard || [];
  let totalLosses = savedData.totalLosses || 0;

  function persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      bestScore,
      unlockedAch: Array.from(unlockedAch),
      leaderboard,
      totalLosses
    }));
  }

  // Canvas
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const DANGER_Y = 74;

  let bubbles = [];
  let particles = [];
  let score = 0;
  let elapsedSec = 0;
  let paused = false;
  let gameOver = false;
  let currentTier = 0;
  let nextTier = 1;
  let isNextJoker = false;
  let dropX = W / 2;
  let canDrop = true;
  let jokerCharge = 0;

  let stats = {
    merges: 0, score: 0, time: 0, maxTier: 0,
    jokers: 0, maxCombo: 0, drops: 0, losses: totalLosses
  };

  let comboCount = 0;
  let comboTimer = 0;
  let dangerTimer = 0;

  function showAchToast(ach) {
    playXpNotify();
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = 'ach-toast';
    toast.innerHTML = `
      <div class="ach-toast-title">🎖️ ${ach.title}</div>
      <div class="ach-toast-desc">${ach.desc}</div>
    `;
    container.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 450);
    }, 3000);
  }

  function checkAchievements() {
    stats.score = score;
    stats.time = elapsedSec;
    stats.losses = totalLosses;
    let changed = false;
    for (const ach of ACHIEVEMENTS) {
      if (!unlockedAch.has(ach.id) && ach.check(stats)) {
        unlockedAch.add(ach.id);
        showAchToast(ach);
        changed = true;
      }
    }
    if (changed) persist();
  }

  function updateNextPreview() {
    const el = document.getElementById('nextPreview');
    if (isNextJoker) {
      el.style.background = 'radial-gradient(circle at 30% 30%, #fff 12%, #93c5fd 40%, #f472b6 70%, #6ee7b7 95%)';
      el.style.boxShadow = 'inset -2px -2px 5px rgba(255,255,255,0.8), 0 0 8px rgba(167,139,250,0.6)';
    } else {
      const [r, g, b] = BUBBLE_TYPES[nextTier].color;
      el.style.background = `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.92) 8%, rgba(${r},${g},${b},0.55) 55%, rgba(${r},${g},${b},0.85) 100%)`;
      el.style.boxShadow = 'inset -2px -2px 4px rgba(255,255,255,0.6)';
    }
  }

  function updateHUD() {
    document.getElementById('scoreVal').textContent = score;
    if (score > bestScore) {
      bestScore = score;
      persist();
    }
    document.getElementById('bestVal').textContent = bestScore;

    const mins = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
    const secs = String(elapsedSec % 60).padStart(2, '0');
    document.getElementById('timeVal').textContent = `${mins}:${secs}`;

    const pct = Math.min(100, Math.floor(jokerCharge));
    document.getElementById('jokerPct').textContent = pct + '%';
    document.getElementById('jokerFill').style.width = pct + '%';
  }

  function spawnMergeParticles(x, y, color, radius) {
    const [r, g, b] = color;
    for (let i = 0; i < 12; i++) {
      const ang = (Math.PI * 2 * i) / 12 + Math.random() * 0.3;
      const spd = 1.2 + Math.random() * 2.5;
      particles.push({
        x: x + Math.cos(ang) * (radius * 0.4),
        y: y + Math.sin(ang) * (radius * 0.4),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.6,
        r: 2.5 + Math.random() * 3.5,
        color: `rgba(${r},${g},${b},`,
        life: 1
      });
    }
  }

  function drawSoapBubble(x, y, radius, tier, isJoker = false, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;

    if (isJoker) {
      const grad = ctx.createRadialGradient(x - radius * 0.3, y - radius * 0.3, radius * 0.08, x, y, radius);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
      grad.addColorStop(0.35, 'rgba(147, 197, 253, 0.55)');
      grad.addColorStop(0.68, 'rgba(244, 114, 182, 0.55)');
      grad.addColorStop(0.9, 'rgba(110, 231, 183, 0.72)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0.85)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const [r, g, b] = BUBBLE_TYPES[tier].color;
      const grad = ctx.createRadialGradient(
        x - radius * 0.28, y - radius * 0.28, radius * 0.05,
        x, y, radius
      );
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.68)');
      grad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, 0.38)`);
      grad.addColorStop(0.84, `rgba(${r}, ${g}, ${b}, 0.68)`);
      grad.addColorStop(0.96, `rgba(${Math.min(255, r + 35)}, ${Math.min(255, g + 35)}, ${Math.min(255, b + 35)}, 0.82)`);
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0.25)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();

      const rimGrad = ctx.createRadialGradient(x + radius * 0.25, y + radius * 0.35, 1, x, y, radius);
      rimGrad.addColorStop(0, 'rgba(255, 230, 250, 0.38)');
      rimGrad.addColorStop(0.6, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = rimGrad;
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.94, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
    ctx.beginPath();
    ctx.ellipse(x - radius * 0.34, y - radius * 0.34, radius * 0.24, radius * 0.13, -Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.arc(x - radius * 0.14, y - radius * 0.5, radius * 0.07, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawAquarium() {
    const backGrad = ctx.createLinearGradient(0, 0, 0, H);
    backGrad.addColorStop(0, 'rgba(195, 222, 252, 0.45)');
    backGrad.addColorStop(1, 'rgba(176, 204, 242, 0.65)');
    ctx.fillStyle = backGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(130, 170, 220, 0.28)';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(14, 18); ctx.lineTo(14, H - 14); ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(W, 0); ctx.lineTo(W - 14, 18); ctx.lineTo(W - 14, H - 14); ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(115, 158, 214, 0.35)';
    ctx.beginPath();
    ctx.moveTo(0, H); ctx.lineTo(14, H - 14); ctx.lineTo(W - 14, H - 14); ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(105, 150, 210, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(1, 1, W - 2, H - 2);

    ctx.save();
    ctx.strokeStyle = dangerTimer > 0 ? 'rgba(225, 65, 65, 0.75)' : 'rgba(115, 150, 200, 0.55)';
    ctx.setLineDash([6, 5]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(8, DANGER_Y);
    ctx.lineTo(W - 8, DANGER_Y);
    ctx.stroke();
    ctx.restore();
  }

  function updatePhysics() {
    if (paused || gameOver) return;

    if (comboTimer > 0) {
      comboTimer--;
      if (comboTimer === 0) comboCount = 0;
    }

    const gravity = 0.28;
    const damping = 0.86;
    const subSteps = 4;

    for (let step = 0; step < subSteps; step++) {
      for (let i = 0; i < bubbles.length; i++) {
        const b = bubbles[i];
        b.vy += gravity / subSteps;
        b.x += b.vx / subSteps;
        b.y += b.vy / subSteps;

        if (b.x - b.r < 4) {
          b.x = 4 + b.r;
          b.vx = Math.abs(b.vx) * 0.5;
        } else if (b.x + b.r > W - 4) {
          b.x = W - 4 - b.r;
          b.vx = -Math.abs(b.vx) * 0.5;
        }

        if (b.y + b.r > H - 4) {
          b.y = H - 4 - b.r;
          b.vy = -b.vy * 0.25;
          b.vx *= 0.92;
        }
      }

      for (let i = 0; i < bubbles.length; i++) {
        for (let j = i + 1; j < bubbles.length; j++) {
          const a = bubbles[i];
          const b = bubbles[j];
          if (a.merged || b.merged) continue;

          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          const minDist = a.r + b.r;

          if (dist < minDist && dist > 0.001) {
            const canMerge =
              (a.isJoker && !b.isJoker && b.tier < BUBBLE_TYPES.length - 1) ||
              (b.isJoker && !a.isJoker && a.tier < BUBBLE_TYPES.length - 1) ||
              (!a.isJoker && !b.isJoker && a.tier === b.tier && a.tier < BUBBLE_TYPES.length - 1);

            if (canMerge) {
              a.merged = true;
              b.merged = true;
              const targetTier = a.isJoker ? b.tier + 1 : a.tier + 1;
              const mx = (a.x + b.x) / 2;
              const my = (a.y + b.y) / 2;

              comboCount++;
              comboTimer = 85;
              if (comboCount > stats.maxCombo) stats.maxCombo = comboCount;

              const gained = BUBBLE_TYPES[targetTier].pts * Math.max(1, Math.min(comboCount, 4));
              score += gained;
              stats.merges++;
              if (targetTier > stats.maxTier) stats.maxTier = targetTier;

              jokerCharge = Math.min(100, jokerCharge + 4.5 + targetTier * 0.8);

              playFlashPop(targetTier, true);
              spawnMergeParticles(mx, my, BUBBLE_TYPES[targetTier].color, BUBBLE_TYPES[targetTier].r);

              bubbles.push({
                x: mx, y: my,
                vx: (a.vx + b.vx) * 0.3,
                vy: -1.2,
                r: BUBBLE_TYPES[targetTier].r,
                tier: targetTier,
                isJoker: false,
                merged: false,
                age: 0
              });

              checkAchievements();
              updateHUD();
              break;
            }

            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = (minDist - dist) * 0.5;
            a.x -= nx * overlap;
            a.y -= ny * overlap;
            b.x += nx * overlap;
            b.y += ny * overlap;

            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const velAlongNormal = rvx * nx + rvy * ny;

            if (velAlongNormal < 0) {
              const impulse = -(1 + 0.18) * velAlongNormal * 0.5;
              a.vx -= impulse * nx;
              a.vy -= impulse * ny;
              b.vx += impulse * nx;
              b.vy += impulse * ny;
              a.vx *= damping;
              b.vx *= damping;
            }
          }
        }
      }
      bubbles = bubbles.filter(b => !b.merged);
    }

    let overflowing = false;
    for (const b of bubbles) {
      b.age++;
      if (b.age > 55 && b.y - b.r < DANGER_Y) {
        overflowing = true;
        break;
      }
    }

    if (overflowing) {
      dangerTimer++;
      if (dangerTimer > 80) {
        triggerGameOver();
      }
    } else {
      dangerTimer = Math.max(0, dangerTimer - 2);
    }

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.04;
      p.life -= 0.03;
    }
    particles = particles.filter(p => p.life > 0);
  }

  function render() {
    ctx.clearRect(0, 0, W, H);
    drawAquarium();

    if (canDrop && !gameOver) {
      const previewR = isNextJoker ? 20 : BUBBLE_TYPES[currentTier].r;
      const clampedX = Math.max(previewR + 6, Math.min(W - previewR - 6, dropX));

      ctx.save();
      ctx.strokeStyle = 'rgba(110, 155, 215, 0.38)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(clampedX, 34);
      ctx.lineTo(clampedX, H - 10);
      ctx.stroke();
      ctx.restore();

      drawSoapBubble(clampedX, 32, previewR, currentTier, isNextJoker, 0.92);
    }

    for (const b of bubbles) {
      drawSoapBubble(b.x, b.y, b.r, b.tier, b.isJoker, 1);
    }

    for (const p of particles) {
      ctx.fillStyle = p.color + p.life + ')';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function gameLoop() {
    updatePhysics();
    render();
    requestAnimationFrame(gameLoop);
  }

  function dropBubble() {
    if (!canDrop || paused || gameOver) return;
    initAudio();

    const isJoker = isNextJoker;
    const radius = isJoker ? 20 : BUBBLE_TYPES[currentTier].r;
    const clampedX = Math.max(radius + 6, Math.min(W - radius - 6, dropX));

    bubbles.push({
      x: clampedX, y: 34,
      vx: (Math.random() - 0.5) * 0.4,
      vy: 1.5,
      r: radius,
      tier: currentTier,
      isJoker: isJoker,
      merged: false,
      age: 0
    });

    stats.drops++;
    if (isJoker) {
      stats.jokers++;
      jokerCharge = 0;
    } else {
      jokerCharge = Math.min(100, jokerCharge + 2.2);
    }

    playFlashPop(currentTier, false);

    currentTier = nextTier;
    if (jokerCharge >= 100) {
      isNextJoker = true;
    } else {
      isNextJoker = false;
      nextTier = Math.floor(Math.random() * 4);
    }

    updateNextPreview();
    updateHUD();
    checkAchievements();

    canDrop = false;
    setTimeout(() => { canDrop = true; }, 340);
  }

  function updatePointer(clientX) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = W / rect.width;
    dropX = (clientX - rect.left) * scaleX;
  }

  canvas.addEventListener('mousemove', e => updatePointer(e.clientX));
  canvas.addEventListener('click', e => {
    updatePointer(e.clientX);
    dropBubble();
  });

  canvas.addEventListener('touchstart', e => {
    e.preventDefault();
    if (e.touches.length > 0) updatePointer(e.touches[0].clientX);
  }, { passive: false });

  canvas.addEventListener('touchmove', e => {
    e.preventDefault();
    if (e.touches.length > 0) updatePointer(e.touches[0].clientX);
  }, { passive: false });

  canvas.addEventListener('touchend', e => {
    e.preventDefault();
    dropBubble();
  }, { passive: false });

  setInterval(() => {
    if (!paused && !gameOver) {
      elapsedSec++;
      updateHUD();
      checkAchievements();
    }
  }, 1000);

  function triggerGameOver() {
    if (gameOver) return;
    gameOver = true;
    totalLosses++;
    checkAchievements();
    persist();
    playXpError();

    document.getElementById('finalScore').textContent = score;
    document.getElementById('finalTime').textContent = document.getElementById('timeVal').textContent;
    document.getElementById('playerNameInput').value = localStorage.getItem('bubble_last_name') || '';
    document.getElementById('modalGameOver').classList.add('active');
  }

  function restartGame() {
    bubbles = [];
    particles = [];
    score = 0;
    elapsedSec = 0;
    jokerCharge = 0;
    comboCount = 0;
    dangerTimer = 0;
    paused = false;
    gameOver = false;
    canDrop = true;
    currentTier = Math.floor(Math.random() * 3);
    nextTier = Math.floor(Math.random() * 4);
    isNextJoker = false;
    stats.merges = 0;
    stats.score = 0;
    stats.time = 0;
    stats.maxTier = 0;
    stats.jokers = 0;
    stats.maxCombo = 0;
    stats.drops = 0;

    setRandomCaption();
    updateNextPreview();
    updateHUD();
    closeModals();
  }

  window.closeModals = function() {
    document.querySelectorAll('.xp-modal-backdrop').forEach(m => m.classList.remove('active'));
    if (!gameOver) paused = false;
  };

  document.getElementById('btnAch').addEventListener('click', () => {
    paused = true;
    document.getElementById('achCount').textContent = unlockedAch.size;
    const list = document.getElementById('achList');
    list.innerHTML = ACHIEVEMENTS.map(a => {
      const ok = unlockedAch.has(a.id);
      return `<div class="ach-item ${ok ? 'unlocked' : ''}">
        <div class="ach-badge">${ok ? '🎖️' : '🔒'}</div>
        <div>
          <div style="font-weight:bold; color:#2b466e;">${a.title}</div>
          <div style="font-size:11px; color:#5c7496;">${a.desc}</div>
        </div>
      </div>`;
    }).join('');
    document.getElementById('modalAch').classList.add('active');
  });

  document.getElementById('btnLb').addEventListener('click', () => {
    paused = true;
    const list = document.getElementById('lbList');
    if (leaderboard.length === 0) {
      list.innerHTML = '<div style="padding:12px; text-align:center; color:#666;">Пока нет записей. Сыграй первую партию!</div>';
    } else {
      list.innerHTML = leaderboard.map((entry, i) => `
        <div class="lb-row">
          <span><b>#${i + 1}</b> ${entry.name}</span>
          <span><b>${entry.score}</b> очк. (${entry.time})</span>
        </div>
      `).join('');
    }
    document.getElementById('modalLb').classList.add('active');
  });

  document.getElementById('btnSound').addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    document.getElementById('btnSound').textContent = soundEnabled ? '🔊' : '🔇';
    if (soundEnabled) playFlashPop(2, true);
  });

  document.getElementById('btnPause').addEventListener('click', () => {
    if (gameOver) return;
    paused = true;
    document.getElementById('modalPause').classList.add('active');
  });

  document.getElementById('resumeBtn').addEventListener('click', closeModals);
  document.getElementById('resumeCrossBtn').addEventListener('click', closeModals);
  document.getElementById('btnRestart').addEventListener('click', restartGame);
  document.getElementById('topRestartBtn').addEventListener('click', restartGame);

  document.getElementById('minBtn').addEventListener('click', () => {
    if (!gameOver) {
      paused = true;
      document.getElementById('modalPause').classList.add('active');
    }
  });

  document.getElementById('saveScoreBtn').addEventListener('click', () => {
    const rawName = document.getElementById('playerNameInput').value.trim();
    const name = rawName || 'Аноним_XP';
    localStorage.setItem('bubble_last_name', rawName);
    leaderboard.push({
      name: name.replace(/[<>&]/g, ''),
      score: score,
      time: document.getElementById('timeVal').textContent
    });
    leaderboard.sort((a, b) => b.score - a.score);
    persist();
    restartGame();
  });

  document.getElementById('skipSaveBtn').addEventListener('click', restartGame);
  document.getElementById('goCloseBtn').addEventListener('click', restartGame);

  updateNextPreview();
  updateHUD();
  requestAnimationFrame(gameLoop);
})();
