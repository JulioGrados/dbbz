'use strict'

const mongoose = require('mongoose')
const Schema = mongoose.Schema
const timestamp = require('mongoose-timestamp')

// Agentes IA que una empresa activó desde crmbz (/agents): uno por empresa y
// tipo, atado a la conexión de WhatsApp que se eligió al activarlo.
//   · daily_report: Reporte diario de conversaciones.
//   · form_filler:  Completar la ficha desde WhatsApp (transcribe audios entrantes
//                   y propone valores de campos; una persona los aprueba).
//   · duplicates:   Detector de contactos duplicados (propone pares; una persona
//                   los fusiona o los marca como distintos).
//   · field_audio:  Audio del yachachiq (transcribe entrevistas de campo, separa
//                   yachachiq / usuario y propone datos de la ficha).
const AiAgentSchema = new Schema(
    {
        company: {
            type: Schema.Types.ObjectId,
            ref: 'Company',
            required: true
        },
        type: {
            type: String,
            enum: ['daily_report', 'form_filler', 'duplicates', 'field_audio', 'voice_call'],
            required: true
        },
        // Obligatoria salvo en `duplicates` (todos los contactos) y `field_audio`
        // (ahí es opcional: la conexión por la que los yachachiq reenvían audios).
        connection: {
            type: Schema.Types.ObjectId,
            ref: 'Connection',
            required: function () { return !['duplicates', 'field_audio'].includes(this.type) }
        },
        status: {
            type: String,
            enum: ['active', 'paused'],
            default: 'active'
        },
        activatedBy: {
            type: Schema.Types.ObjectId,
            ref: 'User'
        },
        activatedAt: {
            type: Date
        },
        // Opciones por tipo de agente (todas apagadas por defecto).
        //   · fieldAgents (field_audio): celulares de los yachachiq (formato 51XXXXXXXXX);
        //     sus audios por WhatsApp se toman como grabaciones de campo.
        //   · assistantName, voice, purpose, maxCallMinutes (voice_call): la conexión es la de Twilio.
        //   · askMissing (form_filler): el bot de IA del chat pregunta los datos de la ficha que faltan.
        settings: {
            fieldAgents: [{ _id: false, mobile: { type: String }, name: { type: String } }],
            // voice_call: cómo se presenta la IA al llamar (nombre, voz, para qué llama, minutos máximos).
            assistantName: { type: String },
            voice: { type: String },
            purpose: { type: String },
            maxCallMinutes: { type: Number },
            askMissing: { type: Boolean }
        },
        // Último escaneo del detector de duplicados: { at, contacts, pairs, ms }
        lastRun: { type: Schema.Types.Mixed }
    }
)

AiAgentSchema.plugin(timestamp)

AiAgentSchema.index({ company: 1, type: 1 }, { unique: true, name: 'company_type' })
AiAgentSchema.index({ type: 1, status: 1 }, { name: 'type_status' })

module.exports = mongoose.model('AiAgent', AiAgentSchema)
