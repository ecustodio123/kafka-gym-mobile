import type { Profile } from './model';

const ranges = [
  {
    upper: 18.5,
    label: 'Por debajo del rango de referencia',
    message: 'Si has notado cambios de peso o energía que te preocupan, puedes comentarlos con un profesional de salud.',
  },
  {
    upper: 25,
    label: 'Dentro del rango de referencia',
    message: 'Tu energía y cómo te sientes al entrenar también te ayudan a conocer tu bienestar.',
  },
  {
    upper: 30,
    label: 'Por encima del rango de referencia',
    message: 'El IMC se basa en tu peso total, incluida la masa muscular. Tómalo como un dato más sobre tu bienestar.',
  },
  {
    upper: Infinity,
    label: 'Rango alto',
    message: 'Puedes conversar sobre este resultado con un profesional de salud si te gustaría entenderlo en tu contexto.',
  },
];

const format = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export function profileBmi({ weight, height }: Profile) {
  if (weight === null || height === null || weight <= 0 || height <= 0) return null;
  const value = weight / (height / 100) ** 2;
  if (!Number.isFinite(value) || value <= 0) return null;

  const range = ranges.find(item => value < item.upper)!;
  // Keep rounded values from appearing to reach the next range.
  const rounded = format.format(value);
  const upper = format.format(range.upper);
  const display = rounded === upper ? `< ${upper}` : rounded;
  return { display, label: range.label, message: range.message };
}
