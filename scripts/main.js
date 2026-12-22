const game = document.querySelector("memory-game");

game.addEventListener("game-state-change", (event) => {
  console.log("Game state:", event.detail);
});

game.addEventListener("game-over", (event) => {
  console.log("Game over:", event.detail);
});
