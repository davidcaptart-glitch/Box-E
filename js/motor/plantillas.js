/* Box-E · de unos pocos números a una sesión completa. */
export const LIBRE = { disciplina: "sombra", asaltos: 3, segundos: 180, descanso: 60, calentamiento: 180, calma: 120, intensidad: "media", trabajo: "mezcla" };

/** Pasos y topes de cada mando de la sesión libre. */
export const MANDOS = {
  asaltos: { nombre: "Asaltos", min: 1, max: 15, paso: 1 },
  segundos: { nombre: "Duración del asalto", min: 30, max: 600, paso: 30, tiempo: true },
  descanso: { nombre: "Descanso", min: 0, max: 300, paso: 15, tiempo: true },
  calentamiento: { nombre: "Calentamiento", min: 0, max: 600, paso: 60, tiempo: true },
  calma: { nombre: "Vuelta a la calma", min: 0, max: 600, paso: 60, tiempo: true }
};

export const mover = (libre, mando, sentido) => {
  const m = MANDOS[mando];
  return { ...libre, [mando]: Math.min(m.max, Math.max(m.min, libre[mando] + sentido * m.paso)) };
};

const OBJETIVO = { pasos: "pies", guardia: "guardia", giros: "giros", mezcla: "pies" };

export function sesionLibre(l) {
  const tramos = [];
  if (l.calentamiento) tramos.push({ tipo: "calentamiento", segundos: l.calentamiento });
  for (let i = 1; i <= l.asaltos; i++) {
    tramos.push({ tipo: "asalto", segundos: l.segundos, intensidad: l.intensidad, ...(l.disciplina === "pies" && { ordenes: l.trabajo, objetivo: OBJETIVO[l.trabajo] }) });
    if (i < l.asaltos && l.descanso) tramos.push({ tipo: "descanso", segundos: l.descanso });
  }
  if (l.calma) tramos.push({ tipo: "vuelta_calma", segundos: l.calma });
  return { id: "libre", nombre: "Sesión libre", disciplina: l.disciplina, tramos };
}
