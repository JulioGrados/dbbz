'use strict'

const mongoose = require('mongoose')
const Schema = mongoose.Schema
const timestamps = require('mongoose-timestamp')

const MessageSchema = new Schema(
  {
    assigned: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    linked: {
      type: Schema.Types.ObjectId,
      ref: 'Contact'
    },
    chat: {
      type: Schema.Types.ObjectId,
      ref: 'Chat'
    },
    senderId: {
      type: String
    },
    // Nota de sistema de una conversación grabada (agente "Conversaciones grabadas"):
    // al tocarla, el CRM abre la grabación y su transcripción.
    recording: { type: Schema.Types.ObjectId, ref: 'Recording' },
    typeMsg: {
      type: String,
      enum: ['text', 'image', 'video', 'document', 'extendedText', 'quoted', 'audio', 'note', 'contact', 'contactsArray', 'sticker', 'location', 'template', 'request_welcome', 'call', 'unsupported', 'poll']
    },
    contacts: [
      {
        mobile: {
          type: String
        },
        names: {
          type: String
        }
      }
    ],
    quoted: {
      id: {
        type: String
      },
      text: {
        type: String
      },
      transmitter: {
        type: String
      },
      typeMsg: {
        type: String
      },
      url: {
        type: String
      },
      caption: {
        type: String
      },
      name: {
        type: String
      },
      latitude: {
        type: String
      },
      longitude: {
        type: String
      },
      contacts: [
        {
          mobile: {
            type: String
          },
          names: {
            type: String
          }
        }
      ]
    },
    quotedText: {
      type: String
    },
    messageQuoted: {
      type: Schema.Types.ObjectId,
      ref: 'Message'
    },
    chatId: {
      type: String
    },
    idMessage: {
      type: String
    },
    latitude: {
      type: String
    },
    longitude: {
      type: String
    },
    text: {
      type: String
    },
    image: {
      type: String
    },
    url: {
      type: String
    },
    name: {
      type: String
    },
    transmitter: {
      type: Boolean,
      default: false
    },
    wamid: {
      type: String
    },
    phoneNoId: {
      type: String
    },
    isDelete: {
      type: Boolean,
      default: false
    },
    isEdit: {
      type: Boolean,
      default: false
    },
    idEdit: {
      type: String,
    },
    textEdit: {
      type: String,
    },
    date: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['received', 'sent', 'delivered', 'read', 'error'],
      default: 'received'
    },
    channel: {
      type: String,
      default: 'Whatsapp'
    },
    company: {
      type: Schema.Types.ObjectId,
      ref: 'Company'
    },
    connection: {
      type: Schema.Types.ObjectId,
      ref: 'Connection'
    },
    reaction: {
      type: String
    },
    // Reacción puesta por el agente (saliente). Se mantiene separada de `reaction`
    // (reacción del contacto, entrante) para no pisar una con otra.
    myReaction: {
      type: String
    },
    referral: {
      source_url: { type: String },
      source_id: { type: String },
      source_type: { type: String },
      headline: { type: String },
      body: { type: String },
      media_type: { type: String },
      image_url: { type: String },
      video_url: { type: String },
      thumbnail_url: { type: String },
      ctwa_clid: { type: String },
    },
    // Datos del template HSM enviado
    templateData: {
      name: { type: String },
      language: { type: String },
      components: { type: Schema.Types.Mixed }
    },
    call: {
      direction: { type: String, enum: ['inbound', 'outbound', 'internal'] },
      status: { type: String },
      duration: { type: Number },
      from: { type: String },
      to: { type: String },
      pbxCallId: { type: String, index: true },
      sip: { type: String },
      agent: { type: Schema.Types.ObjectId, ref: 'User' },
      agentName: { type: String }, // nombre del agente atribuido (denormalizado para la burbuja)
      recordingUrl: { type: String },
      startAt: { type: Date }
    },
    // Transcripción de una nota de voz entrante (agente "Completar ficha").
    // Solo existe si la empresa activó el agente; el resto de mensajes no lo tiene.
    transcript: {
      status: { type: String, enum: ['pending', 'done', 'error', 'skipped'] },
      text: { type: String },
      language: { type: String },
      model: { type: String },
      error: { type: String },
      at: { type: Date }
    },
    // Encuesta de elección única (WAHA sendPoll). El voto del cliente llega por
    // el evento poll.vote y se guarda como un mensaje entrante que cita la encuesta.
    poll: {
      name: { type: String },           // pregunta
      options: [{ type: String }],
      sentTo: { type: String },         // chatId de WAHA al que se envió (@c.us / @lid)
      selected: { type: String },       // última opción elegida por el cliente
      votedAt: { type: Date },
      voteTimestamp: { type: Number }   // timestamp del último voto aplicado (descarta eventos viejos)
    }
  },
  {
    collection: 'messages'
  }
)

MessageSchema.plugin(timestamps, {
  createdAt: { index: true },
  updatedAt: { index: true }
})

MessageSchema.index({
  linked: 1,
  status: 1
})

// Lookup de ACKs de WhatsApp (wahaWorker busca por wamid/senderId)
MessageSchema.index({ wamid: 1 })
MessageSchema.index({ senderId: 1 })

// Propagación de status a mensajes anteriores del chat
MessageSchema.index(
  { chat: 1, transmitter: 1, status: 1, createdAt: -1 },
  { name: 'chat_transmitter_status_createdAt' }
)

module.exports = mongoose.model('Message', MessageSchema)
