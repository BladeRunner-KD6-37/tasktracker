/// <reference types="cypress" />

describe('Phase 1 – Authentication', () => {
  const admin = require('../fixtures/users.json').admin;

  it('should sign up a new user', () => {
    cy.visit('/signup');
    cy.get('input[name="email"]').type(admin.email);
    cy.get('input[name="password"]').type(admin.password);
    cy.get('button[type="submit"]').click();
    cy.url().should('include', '/dashboard');
  });

  it('should log out and login again', () => {
    cy.get('[data-testid="logout-button"]').click();
    cy.url().should('include', '/login');
    cy.login(admin.email, admin.password);
    cy.url().should('include', '/dashboard');
  });

  it('should protect routes after logout', () => {
    cy.get('[data-testid="logout-button"]').click();
    cy.visit('/dashboard');
    cy.url().should('include', '/login');
  });
});
