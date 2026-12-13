'use strict'

const mongoose = require('mongoose')
const Schema = mongoose.Schema
const timestamp = require('mongoose-timestamp')

// Par de contactos que el agente "Detector de duplicados" cree que son la misma
// persona. Nadie se fusiona solo: una persona revisa el par y decide.
//
//   pending   esperando revisión
//   merged    se fusionaron (el contacto `dropped` se borró dentro de `kept`)
//   linked    es la misma persona, pero cada uno conserva su WhatsApp (no se borra)
//   distinct  son personas distintas: el par no vuelve a proponerse
//   ai_hidden solo se parecían por el nombre y la IA no lo propuso (no se muestra;
//             se guarda para no volver a preguntarle cada noche)
//
// `a` y `b` se guardan en orden (a < b) para que el par sea único.
// Varios registros de la misma persona (p. ej. 6 contactos con el mismo celular) dan
// varios pares; en el CRM se revisan juntos como un grupo y la decisión marca todos
// sus pares con el mismo `group`.
const DuplicateCandidateSchema = new Schema(
  {
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    a: { type: Schema.Types.ObjectId, ref: 'Contact', required: true },
    b: { type: Schema.Types.ObjectId, ref: 'Contact', required: true },
    score: { type: Number, min: 0, max: 100 },
    level: { type: String, enum: ['alto', 'medio', 'bajo'] },
    // [{ code: 'same_dni', text: 'Mismo DNI (45128733)' }]
    reasons: [{ _id: false, code: String, text: String }],
    status: {
      type: String,
      enum: ['pending', 'merged', 'linked', 'distinct', 'ai_hidden'],
      default: 'pending'
    },
    kept: { type: Schema.Types.ObjectId, ref: 'Contact' },
    dropped: { type: Schema.Types.ObjectId, ref: 'Contact' },
    // Resumen de lo que hizo la fusión (chats movidos, campos elegidos…): auditoría.
    result: { type: Schema.Types.Mixed },
    // Decisión tomada sobre un grupo de pares (mismo valor en todos sus pares).
    group: { type: String },
    decidedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    decidedAt: { type: Date },
    lastSeenAt: { type: Date },
    // Comparación campo por campo (Fellegi-Sunter): { probability: 0..1,
    // fields: [{ field, label, a, b, result: igual|parecido|distinto|falta, similarity, weight }] }
    match: { type: Schema.Types.Mixed },
    // Lectura de la IA de un par que solo se parece por el nombre:
    // { verdict: 'probable'|'posible'|'distinta', reason, model, at }
    ai: { type: Schema.Types.Mixed }
  }
)

DuplicateCandidateSchema.plugin(timestamp)

DuplicateCandidateSchema.index({ company: 1, a: 1, b: 1 }, { unique: true, name: 'company_pair' })
DuplicateCandidateSchema.index({ company: 1, status: 1, score: -1 }, { name: 'company_status_score' })
DuplicateCandidateSchema.index({ company: 1, a: 1 }, { name: 'company_a' })
DuplicateCandidateSchema.index({ company: 1, b: 1 }, { name: 'company_b' })
DuplicateCandidateSchema.index({ company: 1, group: 1 }, { name: 'company_group', sparse: true })

module.exports = mongoose.model('DuplicateCandidate', DuplicateCandidateSchema)
