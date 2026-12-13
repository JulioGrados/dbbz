'use strict'

const mongoose = require('mongoose')
const Schema = mongoose.Schema
const timestamp = require('mongoose-timestamp')

// Valor de un campo que la IA encontró en una conversación (texto o nota de
// voz transcrita) y que espera la aprobación de una persona. La IA nunca
// escribe en Contact.customFields: solo crea sugerencias.
//
// Las sugerencias aceptadas quedan como historial del dato: de dónde salió,
// cuándo y quién lo aprobó (sirve para la evolución y la trazabilidad).
const FieldSuggestionSchema = new Schema(
  {
    company: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
      required: true
    },
    contact: {
      type: Schema.Types.ObjectId,
      ref: 'Contact',
      required: true
    },
    chat: {
      type: Schema.Types.ObjectId,
      ref: 'Chat'
    },
    source: {
      type: String,
      enum: ['whatsapp', 'audio', 'call', 'import', 'recording'],
      default: 'whatsapp'
    },
    // Grabación de campo de la que salió (source 'recording').
    recording: { type: Schema.Types.ObjectId, ref: 'Recording' },
    // Mensajes de los que salió el valor (el de la cita primero).
    messages: [{ type: Schema.Types.ObjectId, ref: 'Message' }],
    template: {
      type: Schema.Types.ObjectId,
      ref: 'FieldTemplate'
    },
    templateVersion: { type: Number },
    key: { type: String, required: true, trim: true },
    value: { type: String, required: true },
    // Valor que tenía el contacto cuando se creó la sugerencia ('' si no tenía).
    previous: { type: String, default: '' },
    // Frase literal de la conversación que respalda el valor.
    quote: { type: String },
    confidence: { type: Number, min: 0, max: 1 },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'superseded'],
      default: 'pending'
    },
    // Valor finalmente guardado (puede ser una corrección del humano).
    finalValue: { type: String },
    decidedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    decidedAt: { type: Date },
    model: { type: String },
    cost: { type: Number }
  },
  { collection: 'fieldsuggestions' }
)

FieldSuggestionSchema.plugin(timestamp)

FieldSuggestionSchema.index({ company: 1, contact: 1, status: 1 }, { name: 'company_contact_status' })
FieldSuggestionSchema.index({ company: 1, status: 1, createdAt: -1 }, { name: 'company_status_created' })

module.exports = mongoose.model('FieldSuggestion', FieldSuggestionSchema)
