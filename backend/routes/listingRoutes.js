import express from 'express';
import {
  getAllListings,
  getListingById,
  createListing,
  updateListing,
  deleteListing,
  getUserListings,
  getListingStats
} from '../controllers/listingController.js';

const router = express.Router();

// GET /api/listings - Get all listings with filtering and pagination
router.get('/', getAllListings);

// GET /api/listings/stats - Get listing statistics
router.get('/stats', getListingStats);

// GET /api/listings/user/:userId - Get listings by user ID
router.get('/user/:userId', getUserListings);

// GET /api/listings/:id - Get single listing by ID
router.get('/:id', getListingById);

// POST /api/listings - Create new listing
router.post('/', createListing);

// PUT /api/listings/:id - Update listing
router.put('/:id', updateListing);

// DELETE /api/listings/:id - Delete listing (soft delete)
router.delete('/:id', deleteListing);

export default router;