import { useEffect, useState } from 'react';
import { hoje } from '../caca/doDia';

// A data de hoje, que vira sozinha à meia-noite mesmo com o jogo aberto.
// Com o celular bloqueado os timers atrasam ou param, então ao voltar pro jogo confere de novo.
export function useHoje() {
  const [dia, setDia] = useState(() => hoje());

  useEffect(() => {
    let espera;
    const conferir = () => setDia(hoje());

    function agendar() {
      const agora = new Date();
      const amanha = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 1);
      espera = setTimeout(() => {
        conferir();
        agendar();
      }, amanha - agora + 1000);
    }

    const aoVoltar = () => {
      if (document.visibilityState === 'visible') conferir();
    };

    agendar();
    document.addEventListener('visibilitychange', aoVoltar);
    window.addEventListener('focus', conferir);
    return () => {
      clearTimeout(espera);
      document.removeEventListener('visibilitychange', aoVoltar);
      window.removeEventListener('focus', conferir);
    };
  }, []);

  return dia;
}
