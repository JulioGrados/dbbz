'use strict'

const VoiceCall = require('../models/voiceCall')

const { transformParams } = require('utils').transform

const count = async params => {
  const { query } = transformParams(params)
  return VoiceCall.countDocuments(query)
}

const list = async params => {
  const { query, select, populate, sort, limit, skip } = transformParams(params)
  return VoiceCall.find(query, select)
    .populate(populate)
    .sort(sort)
    .limit(limit)
    .skip(skip)
}

const create = async body => VoiceCall.create(body)

const update = async (id, body) => VoiceCall.findOneAndUpdate({ _id: id }, body, { new: true })

// Actualiza solo si cumple la condición (p. ej. abrir el audio de una llamada una sola vez).
const updateWhere = async (query, body) => VoiceCall.findOneAndUpdate(query, body, { new: true })

const remove = async id => VoiceCall.deleteOne({ _id: id })

const detailOnly = async params => {
  const { query, select, populate } = transformParams(params)
  return VoiceCall.findOne(query, select).populate(populate)
}

module.exports = { count, list, create, update, updateWhere, remove, detailOnly }
