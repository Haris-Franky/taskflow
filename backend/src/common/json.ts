import { Schema } from 'mongoose';

// Fait renvoyer `id` à la place de `_id`, retire `__v` et les champs sensibles
export function applyJson(schema: Schema, hidden: string[] = []) {
  schema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: (_doc, ret: Record<string, unknown>) => {
      delete ret._id;
      for (const field of hidden) delete ret[field];
      return ret;
    },
  });
}