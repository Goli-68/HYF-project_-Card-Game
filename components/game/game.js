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
      time: 0,
      cards: [],
    };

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
    this.timeElement = this.querySelector("#time");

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
    this.timeElement.textContent = this.gameState.time;
  }

  checkGameOver() {
    if (this.gameState.matchedCards.length === this.gameState.cards.length) {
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
    this.stopTimer();
    this.hideGameOver();

    this.gameState = {
      moves: 0,
      matches: 0,
      flippedCards: [],
      matchedCards: [],
      isLocked: false,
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

  disconnectedCallback() {
    this.stopTimer();
  }
}

customElements.define("memory-game", MemoryGame);
