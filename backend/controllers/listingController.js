import Listing from '../models/Listing.js';

// Get all listings
export const getAllListings = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      manufacturer,
      build_type,
      price_min,
      price_max,
      location,
      search
    } = req.query;

    // Build filter object
    const filter = { is_active: true };

    if (manufacturer) filter.manufacturer = manufacturer;
    if (build_type) filter.build_type = build_type;
    if (location) filter.location = location;
    if (price_min || price_max) {
      filter.price = {};
      if (price_min) filter.price.$gte = Number(price_min);
      if (price_max) filter.price.$lte = Number(price_max);
    }

    // Search in car_title, manufacturer, model, or description
    if (search) {
      filter.$or = [
        { car_title: { $regex: search, $options: 'i' } },
        { manufacturer: { $regex: search, $options: 'i' } },
        { model: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const listings = await Listing.find(filter)
      .sort({ created_at: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Listing.countDocuments(filter);

    res.json({
      success: true,
      data: listings,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error getting listings:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching listings',
      error: error.message
    });
  }
};

// Get single listing by ID
export const getListingById = async (req, res) => {
  try {
    const listing = await Listing.findOne({
      _id: req.params.id,
      is_active: true
    });

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    res.json({
      success: true,
      data: listing
    });
  } catch (error) {
    console.error('Error getting listing:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching listing',
      error: error.message
    });
  }
};

// Create new listing
export const createListing = async (req, res) => {
  try {
    // Extract data from request body
    const {
      user_id,
      car_title,
      manufacturer,
      model,
      year,
      price,
      location,
      description,
      fuel_type,
      gearbox_type,
      mileage,
      engine_size,
      customs_clearance,
      technical_inspection,
      vin_code,
      steering_side,
      drive_wheels,
      doors,
      car_color,
      build_type,
      build_type_other,
      video_url,
      photos
    } = req.body;

    // Create new listing
    const newListing = new Listing({
      user_id,
      car_title,
      manufacturer,
      model,
      year: parseInt(year),
      price: parseFloat(price),
      location,
      description,
      fuel_type: fuel_type || null,
      gearbox_type: gearbox_type || null,
      mileage: mileage ? parseInt(mileage) : null,
      engine_size: engine_size ? parseFloat(engine_size) : null,
      customs_clearance: customs_clearance || null,
      technical_inspection: technical_inspection || null,
      vin_code: vin_code || null,
      steering_side: steering_side || null,
      drive_wheels: drive_wheels || null,
      doors: doors ? parseInt(doors) : null,
      car_color: car_color || null,
      build_type,
      build_type_other: build_type_other || null,
      video_url: video_url || null,
      photos: photos || [],
      is_active: true
    });

    const savedListing = await newListing.save();

    res.status(201).json({
      success: true,
      message: 'Listing created successfully',
      data: savedListing
    });
  } catch (error) {
    console.error('Error creating listing:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error creating listing',
      error: error.message
    });
  }
};

// Update listing
export const updateListing = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Remove fields that shouldn't be updated directly
    delete updateData._id;
    delete updateData.created_at;
    delete updateData.user_id; // Prevent changing owner

    const updatedListing = await Listing.findByIdAndUpdate(
      id,
      { ...updateData, updated_at: Date.now() },
      { new: true, runValidators: true }
    );

    if (!updatedListing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    res.json({
      success: true,
      message: 'Listing updated successfully',
      data: updatedListing
    });
  } catch (error) {
    console.error('Error updating listing:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error updating listing',
      error: error.message
    });
  }
};

// Delete listing (soft delete)
export const deleteListing = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedListing = await Listing.findByIdAndUpdate(
      id,
      { is_active: false, updated_at: Date.now() },
      { new: true }
    );

    if (!deletedListing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    res.json({
      success: true,
      message: 'Listing deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting listing:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting listing',
      error: error.message
    });
  }
};

// Get user's listings
export const getUserListings = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const listings = await Listing.find({ 
      user_id: userId,
      is_active: true 
    })
    .sort({ created_at: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .exec();

    const total = await Listing.countDocuments({ 
      user_id: userId,
      is_active: true 
    });

    res.json({
      success: true,
      data: listings,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error getting user listings:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user listings',
      error: error.message
    });
  }
};

// Get listing statistics
export const getListingStats = async (req, res) => {
  try {
    const totalListings = await Listing.countDocuments({ is_active: true });
    
    const manufacturerStats = await Listing.aggregate([
      { $match: { is_active: true } },
      { $group: { _id: '$manufacturer', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    const buildTypeStats = await Listing.aggregate([
      { $match: { is_active: true } },
      { $group: { _id: '$build_type', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const priceStats = await Listing.aggregate([
      { $match: { is_active: true } },
      { 
        $group: { 
          _id: null,
          avgPrice: { $avg: '$price' },
          minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        totalListings,
        manufacturerStats,
        buildTypeStats,
        priceStats: priceStats[0] || { avgPrice: 0, minPrice: 0, maxPrice: 0 }
      }
    });
  } catch (error) {
    console.error('Error getting listing stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching listing statistics',
      error: error.message
    });
  }
};