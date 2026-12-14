'use strict'

const ContactField = require('../models/contactField')

const { transformParams } = require('utils').transform

const notFound = () => {
  const error = { status: 404, message: 'El campo no existe.' }
  throw error
}

const count = async params => {
  const { query } = transformParams(params)
  return ContactField.countDocuments(query)
}

const list = async params => {
  const { query, select, populate, sort, limit, skip } = transformParams(params)
  return ContactField.find(query, select)
    .populate(populate)
    .sort(sort)
    .limit(limit)
    .skip(skip)
}

const create = async body => ContactField.create(body)

const update = async (id, body) => {
  const doc = await ContactField.findOneAndUpdate({ _id: id }, body, { new: true, runValidators: true })
  if (doc === null) notFound()
  return doc
}

// Actualiza solo si el documento cumple `query` (p. ej. sigue pendiente).
// Devuelve null si no cumple: permite decisiones atómicas sin carreras.
const updateWhere = async (query, body) =>
  ContactField.findOneAndUpdate(query, body, { new: true, runValidators: true })

const updateMany = async (query, body) => ContactField.updateMany(query, body)

const detail = async params => {
  const { query, select, populate } = transformParams(params)
  const doc = await ContactField.findOne(query, select).populate(populate)
  if (doc === null) notFound()
  return doc
}

const detailOnly = async params => {
  const { query, select, populate } = transformParams(params)
  return ContactField.findOne(query, select).populate(populate)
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
