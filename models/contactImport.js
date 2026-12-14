'use strict'

const mongoose = require('mongoose')
const Schema = mongoose.Schema
const timestamp = require('mongoose-timestamp')

// Importación de contactos desde Excel/CSV (Contactos → Importar desde Excel).
// Guarda qué se subió, cómo se relacionaron las columnas, el resultado y qué
// contactos creó o actualizó (para el historial y para poder deshacer).
const ContactImportSchema = new Schema(
  {
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    fileName: { type: String },
    // [{ column: 'Nº DNI', target: 'dni' | 'mobile' | … | 'field' | 'custom' | 'ignore', key: 'Centro poblado' }]
    mapping: [{ _id: false, column: String, target: String, key: String }],
    // Respuestas unificadas: en «Sexo», «M» se guardó como «Masculino» (se recuerda).
    valueMap: [{ _id: false, key: String, from: String, to: String }],
    // { onExisting: 'fill' | 'replace' | 'skip', tagName }
    options: { type: Schema.Types.Mixed },
    tag: { type: Schema.Types.ObjectId, ref: 'Tag' },
    // Declaración de que se tiene autorización para tratar los datos (Ley 29733).
    consent: { at: Date, by: { type: Schema.Types.ObjectId, ref: 'User' } },
    status: { type: String, enum: ['running', 'done', 'failed', 'undone'], default: 'running' },
    // { rows, created, updated, unchanged, skipped, mergedInFile, errors }
    counts: { type: Schema.Types.Mixed },
    // [{ row, column, message }] (máx. 1000)
    rowErrors: [{ _id: false, row: Number, column: String, message: String }],
    created: [{ type: Schema.Types.ObjectId, ref: 'Contact' }],
    updated: [{ type: Schema.Types.ObjectId, ref: 'Contact' }],
    error: { type: String },
    finishedAt: { type: Date }
  }
)

ContactImportSchema.plugin(timestamp)
ContactImportSchema.index({ company: 1, createdAt: -1 }, { name: 'company_createdAt' })

module.exports = mongoose.model('ContactImport', ContactImportSchema)
