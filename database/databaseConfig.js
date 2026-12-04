
const mongoose = require('mongoose');

const uri = process.env.DB_STRING;

if (!uri) {
  throw new Error('DB_STRING is missing from environment variables');
}

// Connect to MongoDB using the configured connection string.
mongoose.connect(uri)
  .then(() => {
    console.log('Connected to MongoDB successfully');
  })
  .catch((error) => {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  });


// Shipment database and the separate application that writes shipment records.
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
  courier_Reference_No: {
    type: String,
    index: true,
  },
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
}, {
  strict: false,
});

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
}, {
  strict: false,
});

const Cosignment =
  mongoose.models.Cosignment ||
  mongoose.model('Cosignment', CosignmentSchema);

const History =
  mongoose.models.History ||
  mongoose.model('History', HistorySchema);

module.exports = {
  Cosignment,
  Cossignment: Cosignment,
  History,
};
