describe('Fitness Tracker - Detalle de entrenamiento', () => {
  it('navega a Cardio Quemagrasa y muestra sus ejercicios en la pestaña activa', () => {
    cy.visit('/');
    cy.contains('.workout-card', 'Cardio Quemagrasa').click();

    cy.location('pathname').should('include', '/entrenamiento/');
    cy.contains('h1', 'Cardio Quemagrasa').should('be.visible');
    cy.contains('.subtitle', 'Cardio').should('be.visible');

    cy.get('[role="tab"][aria-selected="true"]').should('contain.text', 'Ejercicios');
    cy.contains('.info-card h2', 'Jumping jacks').should('be.visible');
    cy.contains('.info-card h2', 'Burpees').should('be.visible');
    cy.contains('.info-card h2', 'Trote en el lugar').should('be.visible');
  });

  it('alterna a la pestaña Resumen y vuelve a Ejercicios sin recargar datos', () => {
    cy.visit('/entrenamiento/Cardio%20Quemagrasa');
    cy.contains('h1', 'Cardio Quemagrasa').should('be.visible');

    cy.contains('[role="tab"]', 'Resumen').click();
    cy.get('[role="tab"][aria-selected="true"]').should('contain.text', 'Resumen');
    cy.contains('.info-card h2', 'Resumen del entrenamiento').should('be.visible');
    cy.contains('.info-card', '295 kcal').should('be.visible');

    cy.contains('[role="tab"]', 'Ejercicios').click();
    cy.contains('.info-card h2', 'Jumping jacks').should('be.visible');
  });

  it('muestra el estado vacío de Descanso Activo, sin ejercicios', () => {
    cy.visit('/entrenamiento/Descanso%20Activo');
    cy.contains('h1', 'Descanso Activo').should('be.visible');
    cy.contains('.empty-message', 'No hay ejercicios registrados').should('be.visible');

    cy.contains('[role="tab"]', 'Resumen').click();
    cy.contains('.info-card', 'Ejercicios: 0').should('be.visible');
  });
});
