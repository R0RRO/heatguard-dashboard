// Textos de los eventos de pausa (el inicio y el fin se marcan con el botón del clip)
export const BUTTON_EVENT = {
  'pausa-solicitada': { label: 'Toca descanso (clip)', tone: 'bg-st-descanso/10 text-st-descanso border-st-descanso/50' },
  'pausa-inicio': { label: 'Comenzó su pausa', tone: 'bg-st-pausa/10 text-st-pausa border-st-pausa/50' },
  'pausa-fin': { label: 'Terminó su pausa', tone: 'bg-st-normal/10 text-st-normal border-st-normal/50' },
};

// Qué hace el botón mantenido ahora
export const buttonAction = (w) => (w.resting ? 'terminar la pausa' : 'comenzar la pausa');
