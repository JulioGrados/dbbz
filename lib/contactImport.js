'use strict'

const ContactImport = require('../models/contactImport')

const { transformParams } = require('utils').transform

const count = async params => {
  const { query } = transformParams(params)
  return ContactImport.countDocuments(query)
}

const list = async params => {
  const { query, select, populate, sort, limit, skip } = transformParams(params)
  return ContactImport.find(query, select)
    .populate(populate)
    .sort(sort)
    .limit(limit)
    .skip(skip)
}

const create = async body => ContactImport.create(body)

const update = async (id, body) => ContactImport.findOneAndUpdate({ _id: id }, body, { new: true })

const detailOnly = async params => {
  const { query, select, populate } = transformParams(params)
  return ContactImport.findOne(query, select).populate(populate)
}

module.exports = { count, list, create, update, detailOnly }
