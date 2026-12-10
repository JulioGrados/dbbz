'use strict'

const FieldSuggestion = require('../models/fieldSuggestion')

const { transformParams } = require('utils').transform

const notFound = () => {
  const error = { status: 404, message: 'La sugerencia no existe.' }
  throw error
}

const count = async params => {
  const { query } = transformParams(params)
  return FieldSuggestion.countDocuments(query)
}

const list = async params => {
  const { query, select, populate, sort, limit, skip } = transformParams(params)
  return FieldSuggestion.find(query, select)
    .populate(populate)
    .sort(sort)
    .limit(limit)
    .skip(skip)
}

const create = async body => FieldSuggestion.create(body)

const update = async (id, body) => {
  const doc = await FieldSuggestion.findOneAndUpdate({ _id: id }, body, { new: true, runValidators: true })
  if (doc === null) notFound()
  return doc
}

// Actualiza solo si el documento cumple `query` (p. ej. sigue pendiente).
// Devuelve null si no cumple: permite decisiones atómicas sin carreras.
const updateWhere = async (query, body) =>
  FieldSuggestion.findOneAndUpdate(query, body, { new: true, runValidators: true })

const updateMany = async (query, body) => FieldSuggestion.updateMany(query, body)

const detail = async params => {
  const { query, select, populate } = transformParams(params)
  const doc = await FieldSuggestion.findOne(query, select).populate(populate)
  if (doc === null) notFound()
  return doc
}

const detailOnly = async params => {
  const { query, select, populate } = transformParams(params)
  return FieldSuggestion.findOne(query, select).populate(populate)
}

module.exports = {
  count,
  list,
  create,
  update,
  updateWhere,
  updateMany,
  detail,
  detailOnly
}
