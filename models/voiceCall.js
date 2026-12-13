'use strict'

// Llamada telefónica hecha por el agente "Llamadas con IA" (canal Twilio).
// La IA conversa con el contacto; la grabación se guarda como Recording
// (source 'call') y pasa por el mismo proceso del agente 3: transcripción,
// turnos, consentimiento y sugerencias de la ficha que una persona aprueba.

const mongoose = require('mongoose')
const timestamp = require('mongoose-timestamp')

const { Schema } = mongoose

const TurnSchema = new Schema(
  {
    role: { type: String, enum: ['ia', 'usuario'] },
    text: { type: String },
    at: { type: Date }
  },
  { _id: false }
)

const VoiceCallSchema = new Schema(
  {
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    contact: { type: Schema.Types.ObjectId, ref: 'Contact', required: true },
    connection: { type: Schema.Types.ObjectId, ref: 'Connection', required: true },
    requestedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    to: { type: String }, // +51987654321
    from: { type: String },
    status: {
      type: String,
      enum: ['queued', 'ringing', 'in_progress', 'completed', 'busy', 'no_answer', 'failed', 'canceled'],
      default: 'queued'
    },
    twilioSid: { type: String },
    // Secreto de un solo uso con el que Twilio abre el audio de la llamada (no sale de la API).
    streamToken: { type: String, select: false },
    streamAt: { type: Date },
    answeredAt: { type: Date },
    endedAt: { type: Date },
    duration: { type: Number }, // segundos (según Twilio)
    // Lo que dijo la IA durante la llamada (y la persona, si está activa la transcripción en vivo).
    transcript: [TurnSchema],
    // Lo que respondió la persona cuando la IA pidió permiso para grabar.
    consent: { given: { type: Boolean }, at: { type: Date } },
    endedBy: { type: String }, // ia | usuario | limite | error
    endReason: { type: String },
    recording: { type: Schema.Types.ObjectId, ref: 'Recording' },
    recordingDiscarded: { type: Boolean },
    model: { type: String },
    cost: { type: Number, default: 0 }, // USD aproximados de OpenAI (sin la tarifa de Twilio)
    error: { type: String }
  }
)

VoiceCallSchema.plugin(timestamp)

VoiceCallSchema.index({ company: 1, createdAt: -1 }, { name: 'company_created' })
VoiceCallSchema.index({ company: 1, contact: 1, createdAt: -1 }, { name: 'company_contact' })
VoiceCallSchema.index({ twilioSid: 1 }, { name: 'twilio_sid', sparse: true })

module.exports = mongoose.model('VoiceCall', VoiceCallSchema)
