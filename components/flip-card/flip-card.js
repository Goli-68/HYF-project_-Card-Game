class MyCard extends HTMLElement {
  connectedCallback() {
    const title = this.getAttribute("title") || "Default Title";
    const imageInner = this.getAttribute("image-inner") || "";
    const imageBack = this.getAttribute("image-back") || "";

    this.innerHTML = `
        <div class="flip-card">
      <div class="flip-card-inner">
        <div class="flip-card-front">
          <img
            src=${imageInner}
            alt="Avatar"
            style="width: 300px; height: 300px"
          />
        </div>
        <div class="flip-card-back">
          <img
            src=${imageBack}
            alt="Avatar"
            style="width: 300px; height: 300px"
          />
        </div>
      </div>
    </div>
    `;
  }
}

customElements.define("my-card", MyCard);
