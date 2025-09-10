const express = require('express');
const router = express.Router();
const GeneKeysService = require('../services/GeneKeysService');
const { 
  validateBirthData, 
  validateBirthDataFromQuery,
  validateProfileId,
  validateQueryParams 
} = require('../middleware/validation');
const { asyncHandler } = require('../middleware/errorHandler');

// Initialize service
const geneKeysService = new GeneKeysService();

// In-memory storage for profiles (since we're not using a database)
let profiles = [];
let nextProfileId = 1;

/**
 * POST /api/gene-keys/submit-birth-data
 * Generate a complete Gene Keys profile from birth data
 */
router.post('/submit-birth-data', validateBirthData, asyncHandler(async (req, res) => {
  try {
    const birthData = req.validatedData;
    
    console.log('Generating profile for:', birthData.name);
    
    // Generate profile using the service
    const result = await geneKeysService.generateProfile(birthData);
    
    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: 'Failed to generate profile'
      });
    }

    // Create profile object with ID
    const profile = {
      id: nextProfileId++,
      ...result.data,
      status: 'completed',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    // Store profile in memory
    profiles.push(profile);

    // Return success response
    res.status(200).json({
      success: true,
      data: profile
    });

  } catch (error) {
    console.error('Error in submit-birth-data:', error);
    
    // Create failed profile record
    const failedProfile = {
      id: nextProfileId++,
      name: req.validatedData.name,
      birth_data: req.validatedData,
      status: 'failed',
      error_message: error.message,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    profiles.push(failedProfile);

    res.status(500).json({
      success: false,
      error: error.message,
      profile_id: failedProfile.id
    });
  }
}));

/**
 * GET /api/gene-keys-submit-birth-data
 * Alternative GET endpoint for profile generation (useful for testing)
 */
router.get('/submit-birth-data', validateBirthDataFromQuery, asyncHandler(async (req, res) => {
  try {
    const birthData = req.validatedData;
    
    console.log('Generating profile via GET for:', birthData.name);
    
    // Generate profile using the service
    const result = await geneKeysService.generateProfile(birthData);
    
    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: 'Failed to generate profile'
      });
    }

    // Create profile object with ID
    const profile = {
      id: nextProfileId++,
      ...result.data,
      status: 'completed',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    // Store profile in memory
    profiles.push(profile);

    // Return success response
    res.status(200).json({
      success: true,
      data: profile
    });

  } catch (error) {
    console.error('Error in GET submit-birth-data:', error);
    
    // Create failed profile record
    const failedProfile = {
      id: nextProfileId++,
      name: req.validatedData.name,
      birth_data: req.validatedData,
      status: 'failed',
      error_message: error.message,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    profiles.push(failedProfile);

    res.status(500).json({
      success: false,
      error: error.message,
      profile_id: failedProfile.id
    });
  }
}));

/**
 * GET /api/gene-keys/stats
 * Get statistics about stored profiles
 */
router.get('/stats', asyncHandler(async (req, res) => {
  const totalProfiles = profiles.length;
  const completedProfiles = profiles.filter(p => p.status === 'completed').length;
  const failedProfiles = profiles.filter(p => p.status === 'failed').length;
  const pendingProfiles = profiles.filter(p => p.status === 'pending').length;

  // Get recent profiles (last 24 hours)
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const recentProfiles = profiles.filter(p => 
    new Date(p.created_at) > oneDayAgo
  ).length;

  res.status(200).json({
    success: true,
    data: {
      total_profiles: totalProfiles,
      completed_profiles: completedProfiles,
      failed_profiles: failedProfiles,
      pending_profiles: pendingProfiles,
      recent_profiles_24h: recentProfiles,
      success_rate: totalProfiles > 0 ? ((completedProfiles / totalProfiles) * 100).toFixed(2) : 0
    }
  });
}));

/**
 * GET /api/gene-keys/
 * Retrieve all profiles with pagination
 */
router.get('/', validateQueryParams, asyncHandler(async (req, res) => {
  const { per_page, page } = req.validatedQuery;
  
  // Calculate pagination
  const total = profiles.length;
  const totalPages = Math.ceil(total / per_page);
  const startIndex = (page - 1) * per_page;
  const endIndex = startIndex + per_page;
  
  // Get paginated profiles (only basic info)
  const paginatedProfiles = profiles
    .slice(startIndex, endIndex)
    .map(profile => ({
      id: profile.id,
      name: profile.name,
      status: profile.status,
      created_at: profile.created_at
    }));

  // Build pagination URLs
  const baseUrl = `${req.protocol}://${req.get('host')}${req.baseUrl}`;
  const firstPageUrl = `${baseUrl}?page=1&per_page=${per_page}`;
  const lastPageUrl = `${baseUrl}?page=${totalPages}&per_page=${per_page}`;
  const nextPageUrl = page < totalPages ? `${baseUrl}?page=${page + 1}&per_page=${per_page}` : null;
  const prevPageUrl = page > 1 ? `${baseUrl}?page=${page - 1}&per_page=${per_page}` : null;

  res.status(200).json({
    success: true,
    data: {
      current_page: page,
      data: paginatedProfiles,
      first_page_url: firstPageUrl,
      from: total > 0 ? startIndex + 1 : null,
      last_page: totalPages,
      last_page_url: lastPageUrl,
      next_page_url: nextPageUrl,
      path: baseUrl,
      per_page: per_page,
      prev_page_url: prevPageUrl,
      to: total > 0 ? Math.min(endIndex, total) : null,
      total: total
    }
  });
}));

/**
 * GET /api/gene-keys/:id
 * Retrieve a specific profile by its ID
 */
router.get('/:id', validateProfileId, asyncHandler(async (req, res) => {
  const profileId = req.validatedParams.id;
  
  // Find profile by ID
  const profile = profiles.find(p => p.id === profileId);
  
  if (!profile) {
    return res.status(404).json({
      success: false,
      error: 'Profile not found',
      profile_id: profileId
    });
  }

  res.status(200).json({
    success: true,
    data: profile
  });
}));

/**
 * DELETE /api/gene-keys/:id
 * Delete a specific profile
 */
router.delete('/:id', validateProfileId, asyncHandler(async (req, res) => {
  const profileId = req.validatedParams.id;
  
  // Find profile index
  const profileIndex = profiles.findIndex(p => p.id === profileId);
  
  if (profileIndex === -1) {
    return res.status(404).json({
      success: false,
      error: 'Profile not found',
      profile_id: profileId
    });
  }

  // Remove profile
  profiles.splice(profileIndex, 1);

  res.status(200).json({
    success: true,
    message: 'Profile deleted successfully',
    profile_id: profileId
  });
}));

module.exports = router;
