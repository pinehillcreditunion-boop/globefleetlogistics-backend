

const mongoose = require('mongoose');


const uri = process.env.DB_STRING

console.log(uri)

mongoose.connect(uri, { useNewUrlParser: true }).then(() => {
    console.log("connected to database")
})



const match = uri.match(
  /^mongodb(?:\+srv)?:\/\/([^@]+)@([^/?#]+)/
);

let credentialsValid = false;
let hostname = 'Unable to identify';

if (match) {
  const credentials = match[1].split(':');

  try {
    decodeURIComponent(credentials[0]);
    if (credentials[1]) decodeURIComponent(credentials[1]);
    credentialsValid = true;
  } catch (error) {
    credentialsValid = false;
  }

  hostname = match[2];
}

console.log('MongoDB URI validation:', {
  protocolValid: /^mongodb(\+srv)?:\/\//.test(uri),
  structureValid: Boolean(match),
  credentialsEncodingValid: credentialsValid,
  hostname,
  containsInvalidPercentEncoding: /%(?![0-9a-fA-F]{2})/.test(uri),
});

console.log('MongoDB diagnostic:', {
  exists: Boolean(uri),
  length: uri ? uri.length : 0,
  startsCorrectly: uri
    ? /^(mongodb|mongodb\+srv):\/\//.test(uri.trim())
    : false,
  hasLeadingOrTrailingWhitespace: uri
    ? uri !== uri.trim()
    : false,
});


// shipment database and the separate application that writes shipment records.
const CosignmentSchema = new mongoose.Schema({
  shipper_name: String,
  shipper_phoneNumber: String,
  shipper_address: String,
  shipper_email: String,
  reciever_name: String,
  reciever_phoneNumber: String,
  reciever_address: String,
  reciever_email: String,
  type_of_shipment: String,
  weight: String,
  packages: String,
  product: String,
  payment_mode: String,
  carrier: String,
  depature_time: String,
  destination: String,
  pickup_time: String,
  courier: String,
  mode: String,
  latitude: String,
  longitude: String,
  quantity: String,
  total_freight: String,
  courier_Reference_No: { type: String, index: true },
  origin: String,
  pickup_date: String,
  expected_delivery_date: String,
  Qty: String,
  piece_type: String,
  description: String,
  length: String,
  width: String,
  height: String,
  status: String,
}, { strict: false });

const HistorySchema = new mongoose.Schema({
  date: String,
  time: String,
  location: String,
  status: String,
  UploadedBy: String,
  Remarks: String,
  lattitude: String,
  longitude: String,
  cossignment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Cosignment',
  },
}, { strict: false });

const Cosignment = mongoose.models.Cosignment || mongoose.model('Cosignment', CosignmentSchema);
const History = mongoose.models.History || mongoose.model('History', HistorySchema);
//test
module.exports = {  Cosignment, Cossignment: Cosignment, History };
