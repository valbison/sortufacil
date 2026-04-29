// modules/bicho.js
export function init() {
  console.log('Bicho inicializada')
  // aqui você acessa os elementos do view/bicho.html normalmente
  // ex: document.querySelector('.cont-bicho')
}

export function destroy() {
  console.log('Bicho destruída — limpe event listeners aqui')
}