import { conquistar } from './conquistas';

// Um recado pra quem abre o console do navegador. Quem segue a dica ganha uma conquista secreta.
export function deixarRecadoNoConsole() {
  const estilo = 'font: 600 14px monospace; color: #feae34; background: #181425; padding: 6px 10px;';
  console.log('%cPsiu! Abriu o console, é? Programador que fuça merece um segredo.\nDigite abracadabra() e aperte Enter.', estilo);
  window.abracadabra = () => {
    conquistar('fucador');
    return 'Pronto! Volte pro jogo e confira suas conquistas.';
  };
}
