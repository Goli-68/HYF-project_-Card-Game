class FlipCard extends HTMLElement {
  static template = fetch("./components/flip-card/flip-card.html")
    .then((response) => response.text())
    .then((html) => {
      const template = document.createElement("template");
      template.innerHTML = html;
      return template;
    });

  async connectedCallback() {
    const template = await FlipCard.template;

    this.appendChild(template.content.cloneNode(true));

    const imageInner = this.getAttribute("image-inner") || "";
    const imageBack = this.getAttribute("image-back") || "";

    this.querySelector("[data-image-inner]").src = imageInner;
    this.querySelector("[data-image-back]").src = imageBack;
  }
}

customElements.define("flip-card", FlipCard);
