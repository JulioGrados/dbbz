'use strict'

const mongoose = require('mongoose')
const Schema = mongoose.Schema
const timestamp = require('mongoose-timestamp')

// Campo personalizado de la empresa (Configuración → Campos de contacto).
// Aparece en TODOS los contactos. Aquí solo está la definición: el valor de cada
// persona sigue en Contact.customFields ({ key, value }), y solo si tiene uno.
const ContactFieldSchema = new Schema(
  {
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    key: { type: String, required: true, trim: true },
    // `key` en minúsculas: impide que existan 'Ciudad' y 'ciudad'.
    norm: { type: String, required: true },
    type: { type: String, enum: ['text', 'number', 'date', 'option', 'multi'], default: 'text' },
    options: [{ type: String }],
    unit: { type: String },
    // Límites de un número (una edad de 1000 no se guarda).
    min: { type: Number },
    max: { type: Number },
    description: { type: String },
    // false = quitado de los contactos. Los valores se conservan: crear un campo
    // con el mismo nombre lo recupera.
    active: { type: Boolean, default: true },
    // Al unirlo con otro campo: el nombre del que se quedó con los datos. Un Excel que
    // traiga el nombre viejo va directo al nuevo.
    mergedInto: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' }
  },
  { collection: 'contactfields' }
)

ContactFieldSchema.plugin(timestamp)

ContactFieldSchema.index({ company: 1, norm: 1 }, { unique: true, name: 'company_norm' })

module.exports = mongoose.model('ContactField', ContactFieldSchema)
