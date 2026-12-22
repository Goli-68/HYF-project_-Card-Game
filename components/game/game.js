class MemoryGame extends HTMLElement {
  constructor() {
    super();

    this.cards = [
      {
        id: 1,
        pair: "anime",
        image: "public/anime.jpg",
      },
      {
        id: 2,
        pair: "anime",
        image: "public/anime.jpg",
      },
      {
        id: 3,
        pair: "bouquet",
        image: "public/bouquet_of_the_moment_edited.png",
      },
      {
        id: 4,
        pair: "bouquet",
        image: "public/bouquet_of_the_moment_edited.png",
      },
    ];

    this.gameState = {
      moves: 0,
      matches: 0,
      flippedCards: [],
      matchedCards: [],
      isLocked: false,
      // ----------------------------------------------------------------------
      // TODO [TIMER] step 1 of 7
      // Add a `time` property here, starting at 0 (seconds played).
      // gameState is where the game keeps everything it must remember.
      // ----------------------------------------------------------------------
      time: 0,
      cards: [],
    };

    // ------------------------------------------------------------------------
    // TODO [TIMER] step 2 of 7
    // Add two values that are not part of the score:
    //   this.timerId   = null;   // the id that setInterval gives back, needed
    //                            // later to stop the timer. null = not running.
    //   this.startTime = null;   // when the first card was flipped
    // ------------------------------------------------------------------------
    this.timerId = null;
    this.startTime = null;
  }

  connectedCallback() {
    this.render();
    this.initGame();
  }

  render() {
    this.innerHTML = `
            <div class="game-info">
                <p>Moves: <span id="moves">0</span></p>
                <p>Matches: <span id="matches">0</span></p>

                <!--
                  TODO [TIMER] step 3 of 7
                  Show the time here, same pattern as Moves and Matches above:
                  a <p> with text "Time:" and a <span id="time">0</span>, and
                  an "s" after it (e.g.  Time: 12s ).
                -->
            </div>

            <div id="game-board"></div>

            <button id="restart-button">Restart</button>

            <!--
              TODO [GAME OVER] step 1 of 5
              Add the Game Over popup here. It must start hidden. It needs:
                <div id="game-over" class="game-over" hidden>
                  <div class="game-over-box">
                    title (h2), final moves in <strong id="final-moves">,
                    final time in <strong id="final-time">,
                    and <button id="play-again-button">Play again</button>
                  </div>
                </div>
              "hidden" hides an element. Setting element.hidden = false shows
              it again, so the popup can exist from the start but stay
              invisible until the player wins.
            -->
        `;

    this.gameBoard = this.querySelector("#game-board");
    this.movesElement = this.querySelector("#moves");
    this.matchesElement = this.querySelector("#matches");

    // ------------------------------------------------------------------------
    // TODO [TIMER] step 4 of 7
    // Save the time element, like the two lines above:
    //   this.timeElement = this.querySelector("#time");
    // ------------------------------------------------------------------------
    this.timeElement = this.querySelector("#time");

    // ------------------------------------------------------------------------
    // TODO [GAME OVER] step 3 of 5
    // Save the popup:  this.gameOverElement = this.querySelector("#game-over");
    // and make the Play again button call this.restartGame() on click, the
    // same way the Restart button is wired up just below.
    // ------------------------------------------------------------------------
    this.gameOverElement = this.querySelector("#game-over");
    this.querySelector("#play-again-button").addEventListener("click", () => {
      this.restartGame();
    });

    this.querySelector("#restart-button").addEventListener("click", () => {
      this.restartGame();
    });
  }

  initGame() {
    this.gameState.cards = [...this.cards];
    this.shuffleCards();
    this.renderCards();
    this.notifyParent();
  }

  renderCards() {
    this.gameBoard.innerHTML = "";

    this.gameState.cards.forEach((card) => {
      const cardElement = document.createElement("flip-card");

      cardElement.setAttribute("card-id", card.id);
      cardElement.setAttribute("pair", card.pair);
      cardElement.setAttribute("image", card.image);
      cardElement.setAttribute("image-inner", card.image);
      cardElement.setAttribute("image-back", "public/card-back.svg");

      cardElement.addEventListener("click", () => {
        this.handleCardFlip(card);
      });

      this.gameBoard.appendChild(cardElement);
    });
  }

  shuffleCards() {
    const cards = this.gameState.cards;

    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
  }

  handleCardFlip(card) {
    if (this.gameState.isLocked) return;

    if (this.gameState.flippedCards.includes(card)) return;

    if (this.gameState.matchedCards.includes(card)) return;

    // ------------------------------------------------------------------------
    // TODO [TIMER] step 5 of 7
    // Start the timer on the very first flip only:
    //   if the timer is not running yet (this.timerId is null),
    //   call this.startTimer()   (written in step 6).
    // The null check matters: without it every flip would start another timer
    // and the clock would run faster and faster.
    // ------------------------------------------------------------------------
    if (this.timerId === null) {
      this.startTimer();
    }

    this.gameState.flippedCards.push(card);

    const element = this.gameBoard.querySelector(`[card-id="${card.id}"]`);

    element.classList.add("flipped");

    if (this.gameState.flippedCards.length === 2) {
      this.gameState.moves++;
      this.checkForMatch();
    }

    this.updateScore();
    this.notifyParent();
  }

  checkForMatch() {
    const [first, second] = this.gameState.flippedCards;

    if (first.pair === second.pair) {
      this.gameState.matchedCards.push(first, second);
      this.gameState.flippedCards = [];

      this.gameState.matches++;

      this.checkGameOver();
    } else {
      this.gameState.isLocked = true;

      setTimeout(() => {
        [first, second].forEach((card) => {
          const element = this.gameBoard.querySelector(
            `[card-id="${card.id}"]`,
          );

          element.classList.remove("flipped");
        });

        this.gameState.flippedCards = [];
        this.gameState.isLocked = false;

        this.notifyParent();
      }, 1000);
    }
  }

  // ==========================================================================
  // TODO [TIMER] step 6 of 7  —  write startTimer() and stopTimer() HERE
  //
  //   startTimer()
  //     - save the current time:   this.startTime = Date.now();
  //     - start a repeating timer and keep its id:
  //         this.timerId = setInterval(() => { ... }, 250);
  //       every tick it should:
  //         - work out the seconds passed:
  //             Math.floor((Date.now() - this.startTime) / 1000)
  //         - save that in this.gameState.time
  //         - call this.updateScore() so the screen refreshes
  //
  //   stopTimer()
  //     - if this.timerId is null, just return (nothing to stop)
  //     - otherwise: clearInterval(this.timerId); this.timerId = null;
  //
  // How it works:
  //   setInterval(fn, ms) runs fn again and again every `ms` milliseconds and
  //   returns an id. clearInterval(id) stops it. Example, a countdown label:
  //       const id = setInterval(() => console.log("tick"), 1000);
  //       clearInterval(id);   // ticking stops
  //   Why Date.now() instead of time++ : the browser can delay a tick when
  //   the page is busy, so counting ticks makes the clock run slow. Asking
  //   the real clock how much time passed is always right.
  // ==========================================================================
  startTimer() {
    this.startTime = Date.now();
    this.timerId = setInterval(() => {
      this.gameState.time = Math.floor(
        (Date.now() - this.startTime) / 1000,
      );
      this.updateScore();
    }, 250);
  }

  stopTimer() {
    if (this.timerId === null) return;

    clearInterval(this.timerId);
    this.timerId = null;
  }

  updateScore() {
    this.movesElement.textContent = this.gameState.moves;
    this.matchesElement.textContent = this.gameState.matches;

    // ------------------------------------------------------------------------
    // TODO [TIMER] step 7 of 7
    // Show the time, same as the two lines above:
    //   this.timeElement.textContent = this.gameState.time;
    //
    // Step 7 also has 3 small spots further down (search "step 7"):
    //   checkGameOver(), restartGame() and getGameState().
    // ------------------------------------------------------------------------
    this.timeElement.textContent = this.gameState.time;
  }

  checkGameOver() {
    if (this.gameState.matchedCards.length === this.gameState.cards.length) {
      // ----------------------------------------------------------------------
      // The last pair was just matched. Two things to add here:
      //   TODO [TIMER] step 7 (checkGameOver): this.stopTimer();
      //   TODO [GAME OVER] step 4 of 5:        this.showGameOver();
      //     (showGameOver is written in the workspace below)
      // ----------------------------------------------------------------------
      this.stopTimer();
      this.showGameOver();

      this.dispatchEvent(
        new CustomEvent("game-over", {
          detail: this.getGameState(),
          bubbles: true,
        }),
      );
    }
  }

  // ==========================================================================
  // TODO [GAME OVER] step 4 of 5  —  write showGameOver() and hideGameOver() HERE
  //
  //   showGameOver()
  //     - put the final moves in #final-moves and the final time in
  //       #final-time, e.g.
  //         this.querySelector("#final-moves").textContent = ...;
  //     - show the popup after a short delay (about 800 ms), so the last card
  //       finishes flipping first:
  //         this.gameOverTimeoutId = setTimeout(() => {
  //           this.gameOverElement.hidden = false;
  //         }, 800);
  //
  //   hideGameOver()
  //     - clearTimeout(this.gameOverTimeoutId);   // cancel it if still waiting
  //     - this.gameOverElement.hidden = true;
  //
  // Why hideGameOver cancels the timeout: if the player presses Restart
  // during that 800 ms wait, the popup would otherwise still appear on top
  // of the new game.
  // setTimeout(fn, ms) runs fn once after ms milliseconds, like a delayed
  // "Level complete!" screen in a video game.
  // ==========================================================================
  showGameOver() {
    this.querySelector("#final-moves").textContent = this.gameState.moves;
    this.querySelector("#final-time").textContent = this.gameState.time;

    this.gameOverTimeoutId = setTimeout(() => {
      this.gameOverElement.hidden = false;
    }, 800);
  }

  hideGameOver() {
    clearTimeout(this.gameOverTimeoutId);
    this.gameOverTimeoutId = null;
    this.gameOverElement.hidden = true;
  }

  restartGame() {
    // ------------------------------------------------------------------------
    // Before resetting, clean up:
    //   TODO [TIMER] step 7 (restartGame): this.stopTimer();
    //     (otherwise the old timer keeps running behind the new game)
    //   TODO [GAME OVER] step 5 of 5:      this.hideGameOver();
    // ------------------------------------------------------------------------
    this.stopTimer();
    this.hideGameOver();

    this.gameState = {
      moves: 0,
      matches: 0,
      flippedCards: [],
      matchedCards: [],
      isLocked: false,
      // TODO [TIMER] step 7 (restartGame): add  time: 0  here as well
      time: 0,
      cards: [],
    };

    this.initGame();
    this.updateScore();
  }

  getGameState() {
    return {
      moves: this.gameState.moves,
      matches: this.gameState.matches,
      flippedCards: this.gameState.flippedCards.map((card) => card.id),
      matchedCards: this.gameState.matchedCards.map((card) => card.id),
      isLocked: this.gameState.isLocked,
      // TODO [TIMER] step 7 (getGameState): add  time: this.gameState.time
      time: this.gameState.time,
    };
  }

  notifyParent() {
    this.dispatchEvent(
      new CustomEvent("game-state-change", {
        detail: this.getGameState(),
        bubbles: true,
      }),
    );
  }

  // TODO [TIMER] bonus: add a disconnectedCallback() method that calls
  // this.stopTimer(). The browser runs it if <memory-game> is removed from the
  // page, so a timer never keeps ticking for a game that no longer exists.
  disconnectedCallback() {
    this.stopTimer();
  }
}

customElements.define("memory-game", MemoryGame);
