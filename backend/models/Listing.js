import mongoose from 'mongoose';

const listingSchema = new mongoose.Schema({
  car_title: {
    type: String,
    required: true,
    trim: true,
    maxLength: 100
  },
  manufacturer: {
    type: String,
    required: true,
    trim: true
  },
  model: {
    type: String,
    required: true,
    trim: true
  },
  year: {
    type: Number,
    required: true,
    min: 1900,
    max: new Date().getFullYear() + 1
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  location: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxLength: 2000
  },
  fuel_type: {
    type: String,
    enum: ['Gasoline', 'Diesel', 'Electric', 'Hybrid', null],
    default: null
  },
  gearbox_type: {
    type: String,
    enum: ['Manual', 'Automatic', 'Semi-Auto', 'CVT', null],
    default: null
  },
  mileage: {
    type: Number,
    min: 0,
    default: null
  },
  engine_size: {
    type: Number,
    min: 0.1,
    max: 22.0,
    default: null
  },
  customs_clearance: {
    type: String,
    enum: ['Cleared', 'Not Cleared', null],
    default: null
  },
  technical_inspection: {
    type: String,
    enum: ['Valid', 'Expired', 'Not Tested', null],
    default: null
  },
  vin_code: {
    type: String,
    trim: true,
    maxLength: 17,
    default: null
  },
  steering_side: {
    type: String,
    enum: ['Left', 'Right', null],
    default: null
  },
  drive_wheels: {
    type: String,
    enum: ['FWD', 'RWD', 'AWD', null],
    default: null
  },
  doors: {
    type: Number,
    min: 2,
    max: 5,
    default: null
  },
  car_color: {
    type: String,
    trim: true,
    default: null
  },
  build_type: {
    type: String,
    required: true,
    enum: ['Drag', 'Drift', 'Off-road', 'Street', 'Show', 'Factory Modified', 'Other']
  },
  build_type_other: {
    type: String,
    trim: true,
    default: null
  },
  video_url: {
    type: String,
    trim: true,
    default: null
  },
  photos: [{
    type: String // URLs to photo storage
  }],
  is_active: {
    type: Boolean,
    default: true
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
});

// Update the updated_at field before saving
listingSchema.pre('save', function(next) {
  this.updated_at = Date.now();
  next();
});

// Create indexes for better query performance
listingSchema.index({ user_id: 1 });
listingSchema.index({ manufacturer: 1, model: 1 });
listingSchema.index({ build_type: 1 });
listingSchema.index({ price: 1 });
listingSchema.index({ created_at: -1 });
listingSchema.index({ is_active: 1 });

export default mongoose.model('Listing', listingSchema);