// Custom Cypress commands

Cypress.Commands.add('login', (email, password) => {
  cy.visit('/login');
  cy.get('input[name="email"]').type(email);
  cy.get('input[name="password"]').type(password);
  cy.get('button[type="submit"]').click();
  // wait for redirect to dashboard
  cy.url().should('include', '/dashboard');
});

Cypress.Commands.add('createTeam', (teamName) => {
  cy.get('[data-testid="create-team-button"]').click();
  cy.get('input[name="teamName"]').type(teamName);
  cy.get('button[data-testid="confirm-create-team"]').click();
  cy.contains(teamName).should('exist');
});

Cypress.Commands.add('inviteMember', (email) => {
  cy.get('[data-testid="invite-member-button"]').click();
  cy.get('input[name="email"]').type(email);
  cy.get('button[data-testid="send-invite"]').click();
  cy.contains(email).should('exist');
});
