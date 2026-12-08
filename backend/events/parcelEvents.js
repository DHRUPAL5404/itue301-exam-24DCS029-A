const EventEmitter = require('events');

class ParcelEventEmitter extends EventEmitter {}

// Single shared instance across the backend process
const parcelEvents = new ParcelEventEmitter();

module.exports = parcelEvents;
