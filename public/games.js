(() => {
  const container = document.getElementById('game-container');
  const titleEl = document.getElementById('game-title');
  const subtitleEl = document.getElementById('game-subtitle');
  const scoreEl = document.getElementById('score-display');
  const bestEl = document.getElementById('best-display');
  const restartBtn = document.getElementById('restart-btn');
  const navBtns = document.querySelectorAll('.nav-btn');
  const miniCards = document.querySelectorAll('.mini-card');

  let currentGame = 'snake';
  let cleanupFn = null;

  function setScore(score) {
    scoreEl.textContent = score;
    const key = `emodimo11_best_${currentGame}`;
    const best = Math.max(Number(localStorage.getItem(key) || 0), score);
    localStorage.setItem(key, best);
    bestEl.textContent = best;
  }

  function loadBest() {
    const key = `emodimo11_best_${currentGame}`;
    bestEl.textContent = localStorage.getItem(key) || 0;
    scoreEl.textContent = 0;
  }

  function switchGame(name) {
    if (cleanupFn) {
      cleanupFn();
      cleanupFn = null;
    }
    currentGame = name;
    navBtns.forEach(b => b.classList.toggle('active', b.dataset.game === name));
    loadBest();
    container.innerHTML = '';

    if (name === 'snake') startSnake();
    else if (name === '2048') start2048();
    else if (name === 'flappy') startFlappy();
    else if (name === 'memory') startMemory();
    else if (name === 'reaction') startReaction();
    else if (name === 'tictactoe') startTicTacToe();
  }

  navBtns.forEach(btn => btn.addEventListener('click', () => switchGame(btn.dataset.game)));
  miniCards.forEach(card => card.addEventListener('click', () => {
    switchGame(card.dataset.select);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }));
  restartBtn.addEventListener('click', () => switchGame(currentGame));

  // 1. SNAKE
  function startSnake() {
    titleEl.textContent = '🐍 Neon Snake';
    subtitleEl.textContent = 'Use Arrow keys or WASD to move. Eat food to grow!';
    const canvas = document.createElement('canvas');
    canvas.width = 360;
    canvas.height = 360;
    container.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const size = 18;
    let snake = [{ x: 10, y: 10 }];
    let dir = { x: 1, y: 0 };
    let food = { x: 15, y: 10 };
    let score = 0;
    let alive = true;

    const onKey = e => {
      if ((e.key === 'ArrowUp' || e.key === 'w') && dir.y === 0) dir = { x: 0, y: -1 };
      if ((e.key === 'ArrowDown' || e.key === 's') && dir.y === 0) dir = { x: 0, y: 1 };
      if ((e.key === 'ArrowLeft' || e.key === 'a') && dir.x === 0) dir = { x: -1, y: 0 };
      if ((e.key === 'ArrowRight' || e.key === 'd') && dir.x === 0) dir = { x: 1, y: 0 };
    };
    window.addEventListener('keydown', onKey);

    const timer = setInterval(() => {
      if (!alive) return;
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      if (head.x < 0 || head.y < 0 || head.x >= 20 || head.y >= 20 || snake.some(s => s.x === head.x && s.y === head.y)) {
        alive = false;
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(0, 0, 360, 360);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 24px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Game Over!', 180, 180);
        return;
      }
      snake.unshift(head);
      if (head.x === food.x && head.y === food.y) {
        score += 10;
        setScore(score);
        food = { x: Math.floor(Math.random() * 20), y: Math.floor(Math.random() * 20) };
      } else {
        snake.pop();
      }

      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, 360, 360);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(food.x * size + 2, food.y * size + 2, size - 4, size - 4);
      snake.forEach((s, i) => {
        ctx.fillStyle = i === 0 ? '#38bdf8' : '#22c55e';
        ctx.fillRect(s.x * size + 1, s.y * size + 1, size - 2, size - 2);
      });
    }, 110);

    cleanupFn = () => {
      clearInterval(timer);
      window.removeEventListener('keydown', onKey);
    };
  }

  // 2. 2048
  function start2048() {
    titleEl.textContent = '🔢 2048';
    subtitleEl.textContent = 'Use Arrow keys to slide and merge matching numbers.';
    const gridEl = document.createElement('div');
    gridEl.className = 'grid-2048';
    container.appendChild(gridEl);

    let board = Array(16).fill(0);
    let score = 0;

    function addTile() {
      const empty = board.map((v, i) => (v === 0 ? i : -1)).filter(i => i !== -1);
      if (empty.length) {
        board[empty[Math.floor(Math.random() * empty.length)]] = Math.random() < 0.9 ? 2 : 4;
      }
    }

    function render() {
      gridEl.innerHTML = '';
      board.forEach(val => {
        const tile = document.createElement('div');
        tile.className = 'tile-2048';
        tile.textContent = val || '';
        if (val) tile.style.background = `hsl(${(Math.log2(val) * 35) % 360}, 65%, 35%)`;
        gridEl.appendChild(tile);
      });
    }

    function slide(row) {
      let arr = row.filter(Boolean);
      for (let i = 0; i < arr.length - 1; i++) {
        if (arr[i] === arr[i + 1]) {
          arr[i] *= 2;
          score += arr[i];
          setScore(score);
          arr[i + 1] = 0;
        }
      }
      arr = arr.filter(Boolean);
      while (arr.length < 4) arr.push(0);
      return arr;
    }

    const onKey = e => {
      let moved = false;
      const prev = [...board];
      if (e.key === 'ArrowLeft') {
        for (let r = 0; r < 4; r++) board.splice(r * 4, 4, ...slide(board.slice(r * 4, r * 4 + 4)));
      } else if (e.key === 'ArrowRight') {
        for (let r = 0; r < 4; r++) board.splice(r * 4, 4, ...slide(board.slice(r * 4, r * 4 + 4).reverse()).reverse());
      } else if (e.key === 'ArrowUp') {
        for (let c = 0; c < 4; c++) {
          const col = slide([board[c], board[c + 4], board[c + 8], board[c + 12]]);
          [0, 4, 8, 12].forEach((off, i) => (board[c + off] = col[i]));
        }
      } else if (e.key === 'ArrowDown') {
        for (let c = 0; c < 4; c++) {
          const col = slide([board[c], board[c + 4], board[c + 8], board[c + 12]].reverse()).reverse();
          [0, 4, 8, 12].forEach((off, i) => (board[c + off] = col[i]));
        }
      } else return;

      e.preventDefault();
      moved = board.some((v, i) => v !== prev[i]);
      if (moved) {
        addTile();
        render();
      }
    };

    window.addEventListener('keydown', onKey);
    addTile();
    addTile();
    render();
    cleanupFn = () => window.removeEventListener('keydown', onKey);
  }

  // 3. FLAPPY NEON
  function startFlappy() {
    titleEl.textContent = '⚡ Flappy Neon';
    subtitleEl.textContent = 'Click or press Space to jump through the pipes!';
    const canvas = document.createElement('canvas');
    canvas.width = 360;
    canvas.height = 360;
    container.appendChild(canvas);
    const ctx = canvas.getContext('2d');

    let y = 180, vy = 0, score = 0, alive = true;
    let pipes = [{ x: 360, gapY: 140 }];

    const jump = () => { if (alive) vy = -6.2; };
    const onKey = e => { if (e.code === 'Space') { e.preventDefault(); jump(); } };
    canvas.addEventListener('mousedown', jump);
    window.addEventListener('keydown', onKey);

    const timer = setInterval(() => {
      if (!alive) return;
      vy += 0.35;
      y += vy;
      if (y < 0 || y > 345) alive = false;

      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, 360, 360);

      pipes.forEach(p => {
        p.x -= 2.5;
        ctx.fillStyle = '#a855f7';
        ctx.fillRect(p.x, 0, 40, p.gapY - 50);
        ctx.fillRect(p.x, p.gapY + 50, 40, 360);

        if (p.x < 75 && p.x + 40 > 55 && (y < p.gapY - 50 || y + 15 > p.gapY + 50)) {
          alive = false;
        }
        if (Math.abs(p.x - 55) < 1.5) {
          score++;
          setScore(score);
        }
      });

      if (pipes[pipes.length - 1].x < 190) {
        pipes.push({ x: 360, gapY: 80 + Math.random() * 200 });
      }
      pipes = pipes.filter(p => p.x > -50);

      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(55, y, 20, 15);

      if (!alive) {
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 24px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Crashed!', 180, 180);
      }
    }, 20);

    cleanupFn = () => {
      clearInterval(timer);
      canvas.removeEventListener('mousedown', jump);
      window.removeEventListener('keydown', onKey);
    };
  }

  // 4. MEMORY MATCH
  function startMemory() {
    titleEl.textContent = '🃏 Memory Match';
    subtitleEl.textContent = 'Find all 8 matching emoji pairs!';
    const emojis = ['🚀', '🎮', '⚡', '🔥', '💎', '🌈', '👾', '🍕'];
    const deck = [...emojis, ...emojis].sort(() => Math.random() - 0.5);
    const grid = document.createElement('div');
    grid.className = 'grid-memory';
    container.appendChild(grid);

    let flipped = [], matched = 0, moves = 0;

    deck.forEach((emoji, idx) => {
      const card = document.createElement('div');
      card.className = 'mem-card';
      card.textContent = '?';
      card.addEventListener('click', () => {
        if (flipped.length === 2 || card.classList.contains('matched') || flipped.includes(card)) return;
        card.textContent = emoji;
        card.dataset.idx = idx;
        flipped.push(card);
        if (flipped.length === 2) {
          moves++;
          const [a, b] = flipped;
          if (a.textContent === b.textContent) {
            a.classList.add('matched');
            b.classList.add('matched');
            matched++;
            setScore(Math.max(10, 100 - moves * 2));
            flipped = [];
          } else {
            setTimeout(() => {
              a.textContent = '?';
              b.textContent = '?';
              flipped = [];
            }, 600);
          }
        }
      });
      grid.appendChild(card);
    });
  }

  // 5. REACTION TAP
  function startReaction() {
    titleEl.textContent = '⏱️ Reaction Tap';
    subtitleEl.textContent = 'Wait for green, then click as fast as you can!';
    const box = document.createElement('div');
    box.className = 'reaction-box';
    box.style.background = '#1e293b';
    box.textContent = 'Click to Start';
    container.appendChild(box);

    let state = 'idle', startTime = 0, timeout = null;

    box.addEventListener('click', () => {
      if (state === 'idle' || state === 'done') {
        state = 'waiting';
        box.style.background = '#991b1b';
        box.textContent = 'Wait for Green...';
        timeout = setTimeout(() => {
          state = 'ready';
          startTime = performance.now();
          box.style.background = '#16a34a';
          box.textContent = 'CLICK NOW!';
        }, 1200 + Math.random() * 2500);
      } else if (state === 'waiting') {
        clearTimeout(timeout);
        state = 'done';
        box.style.background = '#1e293b';
        box.textContent = 'Too early! Click to retry.';
      } else if (state === 'ready') {
        const ms = Math.round(performance.now() - startTime);
        state = 'done';
        box.style.background = '#1e293b';
        box.textContent = `${ms} ms! Click to try again.`;
        setScore(Math.max(1, 1000 - ms));
      }
    });

    cleanupFn = () => clearTimeout(timeout);
  }

  // 6. TIC-TAC-TOE
  function startTicTacToe() {
    titleEl.textContent = '❌ Tic-Tac-Toe';
    subtitleEl.textContent = 'You are X. Beat the AI!';
    const grid = document.createElement('div');
    grid.className = 'grid-ttt';
    container.appendChild(grid);

    let board = Array(9).fill('');
    let over = false;
    const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];

    function checkWin(b) {
      for (const [a, c, d] of wins) {
        if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
      }
      return b.every(Boolean) ? 'draw' : null;
    }

    function render() {
      grid.innerHTML = '';
      board.forEach((val, i) => {
        const cell = document.createElement('button');
        cell.className = 'ttt-cell';
        cell.textContent = val;
        cell.addEventListener('click', () => {
          if (over || board[i]) return;
          board[i] = 'X';
          let res = checkWin(board);
          if (!res) {
            const empty = board.map((v, idx) => (v === '' ? idx : -1)).filter(idx => idx !== -1);
            if (empty.length) board[empty[Math.floor(Math.random() * empty.length)]] = 'O';
            res = checkWin(board);
          }
          if (res) {
            over = true;
            if (res === 'X') {
              subtitleEl.textContent = 'You Win! 🎉';
              setScore(100);
            } else if (res === 'O') {
              subtitleEl.textContent = 'AI Wins! Try again.';
            } else {
              subtitleEl.textContent = 'Draw!';
              setScore(50);
            }
          }
          render();
        });
        grid.appendChild(cell);
      });
    }
    render();
  }

  switchGame('snake');
})();
