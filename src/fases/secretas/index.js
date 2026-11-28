import { salaBau } from './bau';

// fases bônus, fora da trilha principal: cada uma abre de um jeito (ver secretas.js)
export const salasSecretas = [salaBau];

export const acharSala = (id) => salasSecretas.find((sala) => sala.id === id) ?? null;
