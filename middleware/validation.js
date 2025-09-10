const Joi = require('joi');

/**
 * Validation schema for birth data
 */
const birthDataSchema = Joi.object({
  name: Joi.string()
    .min(2)
    .max(255)
    .required()
    .messages({
      'string.empty': 'Name is required',
      'string.min': 'Name must be at least 2 characters long',
      'string.max': 'Name must not exceed 255 characters',
      'any.required': 'Name is required'
    }),
  
  day: Joi.number()
    .integer()
    .min(1)
    .max(31)
    .required()
    .messages({
      'number.base': 'Day must be a number',
      'number.integer': 'Day must be a whole number',
      'number.min': 'Day must be between 1 and 31',
      'number.max': 'Day must be between 1 and 31',
      'any.required': 'Day is required'
    }),
  
  month: Joi.number()
    .integer()
    .min(1)
    .max(12)
    .required()
    .messages({
      'number.base': 'Month must be a number',
      'number.integer': 'Month must be a whole number',
      'number.min': 'Month must be between 1 and 12',
      'number.max': 'Month must be between 1 and 12',
      'any.required': 'Month is required'
    }),
  
  year: Joi.number()
    .integer()
    .min(1900)
    .max(2100)
    .required()
    .messages({
      'number.base': 'Year must be a number',
      'number.integer': 'Year must be a whole number',
      'number.min': 'Year must be between 1900 and 2100',
      'number.max': 'Year must be between 1900 and 2100',
      'any.required': 'Year is required'
    }),
  
  hour: Joi.number()
    .integer()
    .min(0)
    .max(23)
    .required()
    .messages({
      'number.base': 'Hour must be a number',
      'number.integer': 'Hour must be a whole number',
      'number.min': 'Hour must be between 0 and 23',
      'number.max': 'Hour must be between 0 and 23',
      'any.required': 'Hour is required'
    }),
  
  minute: Joi.number()
    .integer()
    .min(0)
    .max(59)
    .required()
    .messages({
      'number.base': 'Minute must be a number',
      'number.integer': 'Minute must be a whole number',
      'number.min': 'Minute must be between 0 and 59',
      'number.max': 'Minute must be between 0 and 59',
      'any.required': 'Minute is required'
    }),
  
  city: Joi.string()
    .min(2)
    .max(255)
    .required()
    .messages({
      'string.empty': 'City is required',
      'string.min': 'City must be at least 2 characters long',
      'string.max': 'City must not exceed 255 characters',
      'any.required': 'City is required'
    }),
  
  language: Joi.string()
    .valid(
      'English', 'Spanish', 'French', 'German', 'Italian', 
      'Portuguese', 'Dutch', 'Russian', 'Chinese', 'Japanese', 
      'Korean', 'Arabic', 'Hindi'
    )
    .default('English')
    .messages({
      'any.only': 'Language must be one of the supported languages',
      'string.empty': 'Language cannot be empty'
    })
});

/**
 * Validation schema for profile ID
 */
const profileIdSchema = Joi.object({
  id: Joi.number()
    .integer()
    .positive()
    .required()
    .messages({
      'number.base': 'Profile ID must be a number',
      'number.integer': 'Profile ID must be a whole number',
      'number.positive': 'Profile ID must be a positive number',
      'any.required': 'Profile ID is required'
    })
});

/**
 * Validation schema for query parameters
 */
const queryParamsSchema = Joi.object({
  per_page: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .default(10)
    .messages({
      'number.base': 'per_page must be a number',
      'number.integer': 'per_page must be a whole number',
      'number.min': 'per_page must be at least 1',
      'number.max': 'per_page must not exceed 100'
    }),
  
  page: Joi.number()
    .integer()
    .min(1)
    .default(1)
    .messages({
      'number.base': 'page must be a number',
      'number.integer': 'page must be a whole number',
      'number.min': 'page must be at least 1'
    })
});

/**
 * Middleware to validate birth data
 */
const validateBirthData = (req, res, next) => {
  const { error, value } = birthDataSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true
  });

  if (error) {
    const errors = {};
    error.details.forEach(detail => {
      const field = detail.path.join('.');
      errors[field] = [detail.message];
    });

    return res.status(422).json({
      success: false,
      error: 'Validation failed',
      errors: errors
    });
  }

  req.validatedData = value;
  next();
};

/**
 * Middleware to validate profile ID
 */
const validateProfileId = (req, res, next) => {
  const { error, value } = profileIdSchema.validate(req.params, {
    abortEarly: false
  });

  if (error) {
    return res.status(422).json({
      success: false,
      error: 'Invalid profile ID',
      errors: {
        id: [error.details[0].message]
      }
    });
  }

  req.validatedParams = value;
  next();
};

/**
 * Middleware to validate query parameters
 */
const validateQueryParams = (req, res, next) => {
  const { error, value } = queryParamsSchema.validate(req.query, {
    abortEarly: false,
    stripUnknown: true
  });

  if (error) {
    const errors = {};
    error.details.forEach(detail => {
      const field = detail.path.join('.');
      errors[field] = [detail.message];
    });

    return res.status(422).json({
      success: false,
      error: 'Invalid query parameters',
      errors: errors
    });
  }

  req.validatedQuery = value;
  next();
};

/**
 * Middleware to validate birth data from query parameters (for GET endpoint)
 */
const validateBirthDataFromQuery = (req, res, next) => {
  const { error, value } = birthDataSchema.validate(req.query, {
    abortEarly: false,
    stripUnknown: true,
    convert: true // Convert string numbers to actual numbers
  });

  if (error) {
    const errors = {};
    error.details.forEach(detail => {
      const field = detail.path.join('.');
      errors[field] = [detail.message];
    });

    return res.status(422).json({
      success: false,
      error: 'Validation failed',
      errors: errors
    });
  }

  req.validatedData = value;
  next();
};

module.exports = {
  validateBirthData,
  validateProfileId,
  validateQueryParams,
  validateBirthDataFromQuery,
  birthDataSchema,
  profileIdSchema,
  queryParamsSchema
};
