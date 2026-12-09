// Pantalla del trabajador: el estado en palabras y el único botón que corresponde

export function workerHeadline(status, { reqBySupervisor = false, pauseLeftMin = 0 } = {}) {
  switch (status) {
    case 'cansancio': return { title: 'Vas con cansancio.', hint: 'Tu exposición al calor está subiendo. Toma agua y busca sombra cuando puedas.', tone: 'warn' };
    case 'descanso': return {
      title: 'Toca descanso.',
      hint: reqBySupervisor ? 'Tu supervisor pidió una pausa. Busca sombra y agua.' : 'Llegaste al límite de exposición. Busca sombra y agua.',
      tone: 'alert',
    };
    case 'pausa': return { title: 'En pausa.', hint: `Descansa a la sombra y toma agua. Quedan ${pauseLeftMin} min.`, tone: 'pause' };
    case 'finPausa': return { title: 'Pausa cumplida', hint: 'Cuando estés listo, vuelve al trabajo.', tone: 'pause' };
    default: return { title: 'Vas bien.', hint: 'Tu exposición al calor está bajo el límite. Sigue tomando agua.', tone: 'ok' };
  }
}

const ACCION = {
  normal: { label: 'Tomar una pausa', arg: 1 },
  cansancio: { label: 'Tomar una pausa', arg: 1 },
  descanso: { label: 'Empezar pausa', arg: 1 },
  pausa: { label: 'Volver al trabajo', arg: 0 },
  finPausa: { label: 'Volver al trabajo', arg: 0 },
};
export const pauseAction = (status) => (status && ACCION[status] ? { ...ACCION[status] } : null);

// La pausa enviada desde la app deja de esperar apenas el clip cambia de estado
export const pendingAfter = (pending, code) => (pending && pending.from === code ? pending : null);
