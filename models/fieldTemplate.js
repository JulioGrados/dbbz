'use strict'

const mongoose = require('mongoose')
const Schema = mongoose.Schema
const timestamp = require('mongoose-timestamp')

// Ficha de una empresa (puede tener varias; las activas se usan juntas y una
// misma key no puede estar en dos fichas activas): qué campos personalizados se quieren
// completar, con su tipo y sus opciones cerradas. La usa el agente "Completar
// ficha" para saber qué buscar en las conversaciones.
//
// La `key` de cada campo es el nombre con el que se guarda en
// Contact.customFields (que sigue siendo texto libre: la plantilla no cambia
// cómo se guardan los campos, solo guía a la IA y al editor).
// `group` agrupa campos de un mismo tema (p. ej. una tecnología del SGP:
// "Cuyes", "Papa nativa"); en ese caso la key suele llevar el grupo delante.
const FieldSchema = new Schema(
  {
    key: { type: String, required: true, trim: true },
    label: { type: String, trim: true },
    type: {
      type: String,
      enum: ['text', 'number', 'date', 'option', 'multi'],
      default: 'text'
    },
    options: [{ type: String, trim: true }],
    unit: { type: String, trim: true },
    group: { type: String, trim: true },
    // Descripción opcional del campo (hasta 300 caracteres): qué es el dato y cómo
    // reconocerlo. La IA la lee para buscarlo con más precisión. En el CRM se
    // muestra como «Descripción (opcional)».
    hint: { type: String, trim: true }
  },
  { _id: true }
)

const FieldTemplateSchema = new Schema(
  {
    company: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
      required: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    // Sube cada vez que cambian los campos: la línea de base y la de salida se
    // comparan solo dentro de la misma versión.
    version: {
      type: Number,
      default: 1
    },
    active: {
      type: Boolean,
      default: true
    },
    fields: [FieldSchema],
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    // Última persona que cambió la ficha (con updatedAt: "Última modificación").
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  { collection: 'fieldtemplates' }
)

FieldTemplateSchema.plugin(timestamp)

FieldTemplateSchema.index({ company: 1, active: 1 }, { name: 'company_active' })

module.exports = mongoose.model('FieldTemplate', FieldTemplateSchema)
