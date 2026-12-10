'use strict'

const FieldTemplate = require('../models/fieldTemplate')

const { transformParams } = require('utils').transform

const notFound = () => {
  const error = { status: 404, message: 'La plantilla de ficha no existe.' }
  throw error
}

const count = async params => {
  const { query } = transformParams(params)
  return FieldTemplate.countDocuments(query)
}

const list = async params => {
  const { query, select, populate, sort, limit, skip } = transformParams(params)
  return FieldTemplate.find(query, select)
    .populate(populate)
    .sort(sort)
    .limit(limit)
    .skip(skip)
}

const create = async body => FieldTemplate.create(body)

const update = async (id, body) => {
  const doc = await FieldTemplate.findOneAndUpdate({ _id: id }, body, { new: true, runValidators: true })
  if (doc === null) notFound()
  return doc
}

// Actualiza solo si el documento cumple `query` (p. ej. sigue pendiente).
// Devuelve null si no cumple: permite decisiones atómicas sin carreras.
const updateWhere = async (query, body) =>
  FieldTemplate.findOneAndUpdate(query, body, { new: true, runValidators: true })

const updateMany = async (query, body) => FieldTemplate.updateMany(query, body)

const detail = async params => {
  const { query, select, populate } = transformParams(params)
  const doc = await FieldTemplate.findOne(query, select).populate(populate)
  if (doc === null) notFound()
  return doc
}

const detailOnly = async params => {
  const { query, select, populate } = transformParams(params)
  return FieldTemplate.findOne(query, select).populate(populate)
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
