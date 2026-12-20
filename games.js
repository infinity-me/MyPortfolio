import { profile, unlock, save, emit } from "./records";
import { fx } from "./sound";
import { $ } from "./actions";
import "./games.css";
const choose = (a) => a[Math.floor(Math.random() * a.length)];
export async function games(type, renderer, onExit) {
  const screen = document.createElement("section");
  screen.id = "game";
  screen.className = type;
  screen.innerHTML =
    '<div id="console"><div class="gameTop"><b>' +
    {
      chess: "Chess",
      memory: "Memory Match",
      tic: "Tic-Tac-Toe",
      dash: "AMANVERSE Dash",
    }[type] +
    '</b><button id="pauseGame">Pause</button><button id="restartGame">Restart</button><button id="exitGame">Exit</button></div><div id="gameContent"></div><div id="gameStatus" role="status"></div></div>';
  document.body.append(screen);
  let paused = false,
    disposed = false,
    app;
  const out = $("gameStatus"),
    panel = $("gameContent"),
    store = profile.games;
  const status = (s) => (out.textContent = s);
  const outcome = (s) => {
    status(s);
    fx("award");
    emit("win");
  };
  const pause = () => {
    paused = !paused;
    screen.classList.toggle("paused", paused);
    panel.inert = paused;
    $("pauseGame").textContent = paused ? "Resume" : "Pause";
  };
  function close() {
    if (disposed) return;
    disposed = true;
    app?.dispose?.();
    screen.remove();
    save();
    onExit();
  }
  function levels(labels, onchange) {
    const select = document.createElement("select");
    select.setAttribute("aria-label", "Difficulty");
    labels.forEach((label) => select.add(new Option(label)));
    select.selectedIndex = store[type + "Level"] || 0;
    select.onchange = () => {
      store[type + "Level"] = select.selectedIndex;
      save();
      onchange();
    };
    panel.append(select);
    return select;
  }
  function board(n, size) {
    const g = document.createElement("div");
    g.className = "board";
    g.style.setProperty("--cols", size);
    panel.append(g);
    return Array.from({ length: n }, () => {
      const b = document.createElement("button");
      g.append(b);
      return b;
    });
  }
  function memory(icons) {
    let cards, open, matched, moves, elapsed, delay, won;
    const difficulty = levels(["4 pairs", "6 pairs", "10 pairs"], reset);
    function reset() {
      panel.querySelector(".board")?.remove();
      const level = difficulty.selectedIndex,
        n = [4, 6, 10][level],
        ids = Object.keys(icons).slice(0, n);
      const deck = [...ids, ...ids];
      for (let j = deck.length - 1; j > 0; j--) {
        let k = Math.floor(Math.random() * (j + 1));
        [deck[j], deck[k]] = [deck[k], deck[j]];
      }
      cards = board(2 * n, n === 10 ? 5 : 4);
      open = [];
      matched = delay = moves = elapsed = 0;
      won = false;
      cards.forEach((b, i) => {
        b.setAttribute("aria-label", "Card " + (i + 1));
        b.innerHTML =
          '<span>✦</span><svg viewBox="0 0 24 24"><path fill="currentColor" d="' +
          icons[deck[i]] +
          '"/></svg>';
        b.onclick = () => {
          if (delay || b.classList.contains("flipped") || won) return;
          b.classList.add("flipped");
          b.setAttribute("aria-label", deck[i]);
          open.push(i);
          fx("key");
          if (open.length === 2) {
            moves++;
            if (deck[open[0]] === deck[open[1]]) {
              matched++;
              open.forEach((j) => cards[j].classList.add("match"));
              open = [];
              fx("ping");
              if (matched === n) {
                won = true;
                const key = "memoryBest" + level;
                store[key] = Math.min(store[key] || Infinity, moves);
                save();
                if (n === 10) unlock("memory");
                outcome(
                  "All pairs found · " +
                    moves +
                    " moves · " +
                    elapsed.toFixed(1) +
                    " s · Best " +
                    store[key],
                );
              }
            } else delay = 0.86;
          }
        };
      });
    }
    reset();
    return {
      reset,
      tick(dt) {
        if (won) return;
        elapsed += dt;
        if (delay) {
          delay = Math.max(0, delay - dt);
          if (!delay) {
            open.forEach((j) => {
              cards[j].classList.remove("flipped");
              cards[j].setAttribute("aria-label", "Card " + (j + 1));
            });
            open = [];
          }
        }
        status(
          moves +
            " moves · " +
            Math.floor(elapsed) +
            " s · Best " +
            (store["memoryBest" + difficulty.selectedIndex] || "—"),
        );
      },
    };
  }
  function tic() {
    let cells,
      over = false,
      wait = 0;
    const difficulty = levels(["Easy", "Tactical", "Expert"], reset);
    const buttons = board(9, 3);
    const lines = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];
    const winner = () => {
      const line = lines.find(
        ([a, b, c]) =>
          cells[a] && cells[a] === cells[b] && cells[a] === cells[c],
      );
      return line ? cells[line[0]] : cells.every(Boolean) ? "Draw" : "";
    };
    const free = () => buttons.map((_, i) => i).filter((i) => !cells[i]);
    const score = (store.tic ??= { X: 0, O: 0, Draw: 0 });
    function reset() {
      cells = Array(9).fill("");
      wait = 0;
      over = false;
      paint();
    }
    function paint() {
      buttons.forEach((b, i) => {
        b.textContent = cells[i];
        b.setAttribute("aria-label", cells[i] || "Cell " + (i + 1));
      });
      const win = winner();
      if (win) {
        over = true;
        score[win]++;
        save();
        if (win === "X") {
          emit("win");
          fx("award");
        }
      }
      status(
        (win
          ? win === "Draw"
            ? "Draw"
            : win === "X"
              ? "You win"
              : "Computer wins"
          : wait
            ? "Thinking…"
            : "Your turn") +
          " · " +
          score.X +
          " wins / " +
          score.O +
          " losses / " +
          score.Draw +
          " draws",
      );
    }
    function minimax(cpu, depth) {
      const end = winner();
      if (end) return end === "X" ? depth - 10 : end === "O" ? 10 - depth : 0;
      if (depth >= 3 && difficulty.selectedIndex === 1) return 0;
      const scores = free().map((i) => {
        cells[i] = cpu ? "O" : "X";
        const n = minimax(!cpu, depth + 1);
        cells[i] = "";
        return n;
      });
      return cpu ? Math.max(...scores) : Math.min(...scores);
    }
    buttons.forEach(
      (b, i) =>
        (b.onclick = () => {
          if (wait || cells[i] || over) return;
          cells[i] = "X";
          fx("key");
          wait = 0.45;
          paint();
        }),
    );
    reset();
    return {
      reset,
      tick(dt) {
        if (!wait || over) return;
        wait = Math.max(0, wait - dt);
        if (!wait) {
          const moves = free().map((i) => {
            cells[i] = "O";
            const n = difficulty.selectedIndex ? minimax(false, 0) : 0;
            cells[i] = "";
            return { n, i };
          });
          cells[
            choose(
              moves.filter((o) => o.n === Math.max(...moves.map((x) => x.n))),
            ).i
          ] = "O";
          paint();
          fx("key");
        }
      },
    };
  }
  function chess(Chess) {
    let game = new Chess(),
      selected = null,
      delay = 0,
      resigned = false,
      promotion = null;
    if (store.pgn)
      try {
        game.loadPgn(store.pgn);
      } catch {}
    const difficulty = levels(["Friendly", "Club", "Expert"], () => {});
    const buttons = board(64, 8),
      controls = document.createElement("div"),
      history = document.createElement("div");
    panel.append(history, controls);
    history.className = "moveList";
    controls.innerHTML =
      '<button id="undoMove">Undo</button> <button id="resign">Resign</button> <span id="promote"></span>';
    const values = { p: 100, n: 322, b: 333, r: 509, q: 943, k: 0 };
    const unicode = { w: "♔♕♖♗♘♙", b: "♚♛♜♝♞♟" };
    function paint() {
      const moves = selected
        ? game.moves({ square: selected, verbose: true })
        : [];
      buttons.forEach((b, j) => {
        const square = "abcdefgh"[j % 8] + (8 - Math.floor(j / 8)),
          piece = game.get(square);
        b.className =
          ((j + Math.floor(j / 8)) % 2 ? "dark " : "light ") +
          (square === selected ? "selected " : "") +
          (moves.some((o) => o.to === square) ? "legal " : "") +
          (piece?.color === "w" ? "white" : "black");
        b.textContent = piece
          ? unicode[piece.color]["kqrbnp".indexOf(piece.type)]
          : "";
        b.setAttribute("aria-label", square);
        b.onclick = () => {
          if (resigned || promotion || game.isGameOver() || game.turn() !== "w")
            return;
          let m = moves.find((o) => o.to === square);
          if (m?.promotion) {
            promotion = m;
            $("promote").replaceChildren();
            for (const ch of ["q", "r", "b", "n"]) {
              const opt = document.createElement("button");
              opt.textContent = unicode.w["kqrbnp".indexOf(ch)];
              opt.onclick = () => move({ ...m, promotion: ch });
              $("promote").append(opt);
            }
          } else if (m) move(m);
          else {
            selected = piece?.color === "w" ? square : null;
            paint();
          }
        };
      });
      history.textContent = game
        .history()
        .map((m, i) => (i % 2 ? "" : 1 + i / 2 + ". ") + m)
        .join("  ");
      history.scrollTop = history.scrollHeight;
      let msg = resigned
        ? "You resigned"
        : game.isCheckmate()
          ? "Checkmate · " + (game.turn() === "b" ? "You win" : "Computer wins")
          : game.isStalemate()
            ? "Stalemate"
            : game.isDraw()
              ? "Draw"
              : game.turn() === "w"
                ? "Your move"
                : "Computer thinking…";
      if (game.isCheck() && !game.isGameOver()) msg += " · Check";
      status(msg);
    }
    function move(m) {
      const to = panel.querySelector('[aria-label="' + m.to + '"]');
      if (to && !matchMedia("(prefers-reduced-motion: reduce)").matches)
        to.animate(
          [
            { boxShadow: "inset 0 0 0 4px #fff3c8", scale: 0.81 },
            { boxShadow: "inset 0 0 0 0px #fff0", scale: 1 },
          ],
          { duration: 310 },
        );
      game.move(m);
      fx("key");
      selected = promotion = null;
      $("promote").replaceChildren();
      const end = game.isGameOver();
      if (end) {
        unlock("chess");
        if (game.isCheckmate() && game.turn() === "b") {
          unlock("mate");
          emit("win");
        }
      }
      store.pgn = end ? "" : game.pgn();
      save();
      delay = 0.55;
      paint();
    }
    function reset() {
      game.reset();
      selected = promotion = null;
      $("promote").replaceChildren();
      resigned = false;
      store.pgn = "";
      save();
      paint();
    }
    $("resign").onclick = () => {
      if (!game.isGameOver() && game.history().length) {
        resigned = true;
        unlock("chess");
        store.pgn = "";
        save();
        paint();
      }
    };
    $("undoMove").onclick = () => {
      if (resigned || game.isGameOver()) return;
      game.undo();
      if (game.turn() === "b") game.undo();
      selected = promotion = null;
      $("promote").replaceChildren();
      store.pgn = game.pgn();
      save();
      paint();
    };
    function computer() {
      const difficultyLevel = difficulty.selectedIndex;
      const options = game.moves({ verbose: true });
      if (!difficultyLevel) return choose(options);
      let best = -Infinity,
        choice;
      for (const m of options) {
        const mid = 3.5 - Math.abs(m.to.charCodeAt(0) - 100.5);
        let score =
          (values[m.captured] || 0) +
          (m.promotion ? 815 : 0) +
          mid * 6 +
          Math.random() * 19 +
          (m.san.includes("+") ? 39 : 0);
        if (m.san.includes("#")) return m;
        if (difficultyLevel === 2) {
          game.move(m);
          let worst = 0;
          for (const n of game.moves({ verbose: true })) {
            worst = Math.max(
              worst,
              (values[n.captured] || 0) +
                (n.san.includes("#") ? 9999 : n.san.includes("+") ? 33 : 0),
            );
          }
          score -= worst;
          game.undo();
        }
        if (score > best) {
          best = score;
          choice = m;
        }
      }
      return choice;
    }
    paint();
    emit("context", "chess");
    return {
      reset,
      tick(dt) {
        if (game.turn() === "b" && !resigned && !game.isGameOver()) {
          delay -= dt;
          if (delay <= 0) move(computer());
        }
      },
    };
  }
  if (type === "chess") app = chess((await import("chess.js")).Chess);
  if (type === "tic") app = tic();
  if (type === "memory") app = memory((await import("./icons.json")).default);
  if (type === "dash")
    app = (await import("./runner")).runner(
      renderer,
      status,
      screen,
      () => paused,
    );
  $("restartGame").onclick = () => {
    if (paused) pause();
    app.reset();
  };
  $("pauseGame").onclick = pause;
  $("exitGame").onclick = close;
  return {
    close,
    draw(dt, t) {
      if (!disposed && !paused) app.tick?.(dt, t);
      if (app.render) {
        app.render();
        return true;
      }
      return false;
    },
  };
}
