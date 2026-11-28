import { salaBau } from './bau';
import { salaEspelho } from './espelho';

// fases bônus, fora da trilha principal: cada uma abre de um jeito (ver secretas.js)
export const salasSecretas = [salaBau, salaEspelho];

export const acharSala = (id) => salasSecretas.find((sala) => sala.id === id) ?? null;
