import { ValueTransformer } from 'typeorm';

// MySQL renvoie les DECIMAL sous forme de chaîne : conversion en nombre à la lecture.
export const decimalTransformer: ValueTransformer = {
  to: (value?: number | null) => value,
  from: (value?: string | null) =>
    value === null || value === undefined ? value : Number(value),
};
