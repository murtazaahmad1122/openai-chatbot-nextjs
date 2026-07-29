describe("responsive login page", () => {
  it("remains usable on a mobile viewport", () => {
    cy.viewport(390, 844);
    cy.visit("/login");

    cy.contains("h1", "Welcome back").should("be.visible");
    cy.get('input[name="email"]').should("be.visible");
    cy.get('button[type="submit"]').should("be.visible");
  });
});
