'use strict'

const mongoose = require('mongoose')
const Schema = mongoose.Schema
const timestamp = require('mongoose-timestamp')

// Agentes IA que una empresa activó desde crmbz (/agents): uno por empresa y
// tipo, atado a la conexión de WhatsApp que se eligió al activarlo.
//   · daily_report: Reporte diario de conversaciones.
//   · form_filler:  Completar la ficha desde WhatsApp (transcribe audios entrantes
//                   y propone valores de campos; una persona los aprueba).
const AiAgentSchema = new Schema(
    {
        company: {
            type: Schema.Types.ObjectId,
            ref: 'Company',
            required: true
        },
        type: {
            type: String,
            enum: ['daily_report', 'form_filler'],
            required: true
        },
        connection: {
            type: Schema.Types.ObjectId,
            ref: 'Connection',
            required: true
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
        //   · askMissing (form_filler): el bot de IA del chat pregunta los datos
        //     de la ficha que faltan y los deja como sugerencias pendientes.
        settings: {
            askMissing: { type: Boolean, default: false }
        }
    }
)

AiAgentSchema.plugin(timestamp)

AiAgentSchema.index({ company: 1, type: 1 }, { unique: true, name: 'company_type' })
AiAgentSchema.index({ type: 1, status: 1 }, { name: 'type_status' })

module.exports = mongoose.model('AiAgent', AiAgentSchema)
