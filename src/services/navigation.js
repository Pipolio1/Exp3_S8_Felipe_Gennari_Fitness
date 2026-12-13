// Recarga la ventana. Envuelta en un módulo para que las pruebas puedan
// sustituirla: jsdom no permite redefinir window.location.reload.
export function reloadPage() {
  window.location.reload();
}
