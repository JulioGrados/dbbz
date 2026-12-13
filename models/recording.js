'use strict'

const mongoose = require('mongoose')
const Schema = mongoose.Schema
const timestamp = require('mongoose-timestamp')

// Grabación de campo (agente IA "Audio del yachachiq"): la entrevista del
// yachachiq (agente de campo) con un usuario. Llega subida desde el CRM o
// reenviada por el yachachiq al WhatsApp de la empresa.
//
// La IA la transcribe, separa los turnos (yachachiq / usuario), busca la frase
// de consentimiento y propone datos de la ficha como FieldSuggestion
// (source 'recording'); una persona los aprueba. Nunca escribe en el contacto.
const SegmentSchema = new Schema(
  {
    // Hablante según la transcripción ("A", "B"…; por trozo de audio)
    speaker: { type: String },
    role: { type: String, enum: ['yachachiq', 'usuario', 'otro'], default: 'otro' },
    start: { type: Number }, // segundos desde el inicio de la grabación
    end: { type: Number },
    text: { type: String }
  },
  { _id: false }
)

const RecordingSchema = new Schema(
  {
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    // Usuario entrevistado (puede faltar si llegó por WhatsApp sin un DNI conocido).
    contact: { type: Schema.Types.ObjectId, ref: 'Contact' },
    source: { type: String, enum: ['upload', 'whatsapp', 'call'], required: true },
    // source 'call': la llamada del agente "Llamadas con IA" de la que salió.
    voiceCall: { type: Schema.Types.ObjectId, ref: 'VoiceCall' },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    // Por WhatsApp: el mensaje con el audio y el chat del yachachiq.
    message: { type: Schema.Types.ObjectId, ref: 'Message' },
    chat: { type: Schema.Types.ObjectId, ref: 'Chat' },
    fieldAgent: { name: { type: String }, mobile: { type: String } },
    // DNI con el que se buscó al cliente (escrito por el asesor en el chat).
    dni: { type: String },
    // O el celular del cliente (51XXXXXXXXX), si el asesor escribió eso en vez del DNI.
    clientMobile: { type: String },
    // Mensaje del que salió el DNI o el celular (cada uno se usa para una sola tanda de audios).
    dniMessage: { type: Schema.Types.ObjectId, ref: 'Message' },
    fileName: { type: String },
    // Nota de sistema en el chat del cliente ("Conversación grabada procesada · N datos sugeridos").
    chatNote: { type: Schema.Types.ObjectId, ref: 'Message' },
    url: { type: String, required: true }, // ruta en el almacenamiento (como Message.url)
    mimetype: { type: String },
    size: { type: Number },
    duration: { type: Number }, // segundos
    status: {
      type: String,
      // waiting_contact: llegó por WhatsApp y falta saber de quién es
      enum: ['waiting_contact', 'queued', 'processing', 'done', 'error'],
      default: 'queued'
    },
    error: { type: String },
    segments: [SegmentSchema],
    // Cómo se separaron los turnos: 'diarize' (el modelo distingue voces) o 'ai' (la IA por el contenido)
    turnsBy: { type: String },
    consent: {
      detected: { type: Boolean },
      quote: { type: String },
      // Una persona confirmó (o negó) el consentimiento después de escuchar.
      confirmed: { type: Boolean },
      confirmedBy: { type: Schema.Types.ObjectId, ref: 'User' },
      confirmedAt: { type: Date }
    },
    suggestions: { type: Number, default: 0 },
    model: { type: String },
    cost: { type: Number, default: 0 }, // USD aproximados
    processedAt: { type: Date }
  }
)

RecordingSchema.plugin(timestamp)

RecordingSchema.index({ company: 1, createdAt: -1 }, { name: 'company_created' })
RecordingSchema.index({ company: 1, contact: 1, createdAt: -1 }, { name: 'company_contact' })
RecordingSchema.index({ company: 1, status: 1 }, { name: 'company_status' })
RecordingSchema.index({ message: 1 }, { name: 'message', unique: true, partialFilterExpression: { message: { $exists: true } } })

module.exports = mongoose.model('Recording', RecordingSchema)
