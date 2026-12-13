'use strict'

const DuplicateCandidate = require('../models/duplicateCandidate')

const { transformParams } = require('utils').transform

const notFound = () => {
  const error = { status: 404, message: 'El par de duplicados no existe.' }
  throw error
}

const count = async params => {
  const { query } = transformParams(params)
  return DuplicateCandidate.countDocuments(query)
}

const list = async params => {
  const { query, select, populate, sort, limit, skip } = transformParams(params)
  return DuplicateCandidate.find(query, select)
    .populate(populate)
    .sort(sort)
    .limit(limit)
    .skip(skip)
}

const create = async body => DuplicateCandidate.create(body)

const update = async (id, body) => {
  const doc = await DuplicateCandidate.findOneAndUpdate({ _id: id }, body, { new: true, runValidators: true })
  if (doc === null) notFound()
  return doc
}

// Actualiza solo si el documento cumple `query` (p. ej. sigue pendiente).
// Devuelve null si no cumple: permite decisiones atómicas sin carreras.
const updateWhere = async (query, body) =>
  DuplicateCandidate.findOneAndUpdate(query, body, { new: true, runValidators: true })

const updateMany = async (query, body) => DuplicateCandidate.updateMany(query, body)

// Crea el par o, si ya existía, actualiza solo lo indicado (bulk, para el escaneo).
const bulkWrite = async ops => (ops.length ? DuplicateCandidate.bulkWrite(ops, { ordered: false }) : null)

const removeMany = async query => DuplicateCandidate.deleteMany(query)

const detail = async params => {
  const { query, select, populate } = transformParams(params)
  const doc = await DuplicateCandidate.findOne(query, select).populate(populate)
  if (doc === null) notFound()
  return doc
}

const detailOnly = async params => {
  const { query, select, populate } = transformParams(params)
  return DuplicateCandidate.findOne(query, select).populate(populate)
}

module.exports = {
  count,
  list,
  create,
  update,
  updateWhere,
  updateMany,
  bulkWrite,
  removeMany,
  detail,
  detailOnly
}
