const mongoose = require('mongoose');

let connectionPromise;

function getMongoUri() {
  const raw = process.env.DB_STRING;
  if (!raw || !String(raw).trim()) {
    const error = new Error('DB_STRING is not configured in the backend environment.');
    error.statusCode = 500;
    throw error;
  }

  const uri = String(raw).trim().replace(/^['"]+|['"]+$/g, '');
  if (!/^mongodb(?:\+srv)?:\/\//i.test(uri)) {
    const error = new Error('DB_STRING must begin with mongodb:// or mongodb+srv://.');
    error.statusCode = 500;
    throw error;
  }
  if (/%(?![0-9a-f]{2})/i.test(uri)) {
    const error = new Error('DB_STRING contains invalid percent-encoding. URL-encode special characters in the MongoDB username and password.');
    error.statusCode = 500;
    throw error;
  }

  const authority = uri.replace(/^mongodb(?:\+srv)?:\/\//i, '').split(/[/?#]/, 1)[0];
  const atIndex = authority.lastIndexOf('@');
  if (atIndex >= 0) {
    const credentials = authority.slice(0, atIndex);
    const separator = credentials.indexOf(':');
    const parts = separator >= 0
      ? [credentials.slice(0, separator), credentials.slice(separator + 1)]
      : [credentials];
    try {
      parts.forEach((part) => decodeURIComponent(part));
    } catch (_error) {
      const error = new Error('DB_STRING has invalid percent-encoding in its username or password. URL-encode special characters such as @, # and %.');
      error.statusCode = 500;
      throw error;
    }
  }
  return uri;
}

async function connectDB() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (connectionPromise) return connectionPromise;

  const uri = getMongoUri();
  connectionPromise = mongoose.connect(uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 15000,
    connectTimeoutMS: 15000,
  }).then(() => mongoose.connection).catch((error) => {
    connectionPromise = null;
    throw error;
  });

  return connectionPromise;
}

// Keep these model names, fields and references compatible with the existing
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

module.exports = { connectDB, Cosignment, Cossignment: Cosignment, History };
