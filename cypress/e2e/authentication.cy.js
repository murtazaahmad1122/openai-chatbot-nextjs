describe("authentication experience", () => {
  it("redirects unauthenticated visitors from chat to login", () => {
    cy.visit("/chat");
    cy.location("pathname").should("equal", "/login");
    cy.contains("h1", "Welcome back").should("be.visible");
  });

  it("switches between login and registration forms", () => {
    cy.visit("/login");
    cy.get('input[name="email"]').should("be.visible");
    cy.get('input[name="password"]').should("be.visible");
    cy.get('input[name="name"]').should("not.exist");

    cy.contains("button", "Need an account? Register").click();

    cy.contains("h1", "Create your account").should("be.visible");
    cy.get('input[name="name"]').should("be.visible");
    cy.get('input[name="password"]').should("have.attr", "minlength", "8");
  });

  it("protects chat history APIs without a session", () => {
    cy.request({ url: "/api/chats", failOnStatusCode: false })
      .its("status")
      .should("equal", 401);
  });
});
