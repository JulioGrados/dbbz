'use strict'

const Recording = require('../models/recording')

const { transformParams } = require('utils').transform

const count = async params => {
  const { query } = transformParams(params)
  return Recording.countDocuments(query)
}

const list = async params => {
  const { query, select, populate, sort, limit, skip } = transformParams(params)
  return Recording.find(query, select)
    .populate(populate)
    .sort(sort)
    .limit(limit)
    .skip(skip)
}

const create = async body => Recording.create(body)

const update = async (id, body) => Recording.findOneAndUpdate({ _id: id }, body, { new: true })

const remove = async id => Recording.deleteOne({ _id: id })

const detailOnly = async params => {
  const { query, select, populate } = transformParams(params)
  return Recording.findOne(query, select).populate(populate)
}

module.exports = { count, list, create, update, remove, detailOnly }
