import { salaBau } from './bau';
import { salaEspelho } from './espelho';
import { salaToca } from './toca';

// fases bônus, fora da trilha principal: cada uma abre de um jeito (ver secretas.js)
export const salasSecretas = [salaBau, salaEspelho, salaToca];

export const acharSala = (id) => salasSecretas.find((sala) => sala.id === id) ?? null;
