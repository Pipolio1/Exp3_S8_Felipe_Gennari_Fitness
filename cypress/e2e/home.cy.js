describe('Fitness Tracker - Portada', () => {
  it('carga el catálogo de entrenamientos desde la API REST mock', () => {
    cy.visit('/');

    cy.contains('h1', 'Elige tu entrenamiento').should('be.visible');
    cy.get('.workout-card').should('have.length', 6);

    const titulos = ['Cardio Quemagrasa', 'Fuerza Total', 'HIIT Express', 'Yoga Matinal', 'Core de Acero', 'Descanso Activo'];
    titulos.forEach((titulo) => {
      cy.contains('.workout-card h2', titulo).should('be.visible');
    });

    // El navbar muestra los mismos entrenamientos como enlaces de navegación.
    cy.get('.navbar-links a').should('have.length', 6);
    cy.contains('.navbar-links a', 'HIIT Express').should('be.visible');
  });
});
