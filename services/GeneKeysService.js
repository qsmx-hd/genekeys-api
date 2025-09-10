const axios = require('axios');

class GeneKeysService {
  constructor() {
    this.geneKeysApiUrl = process.env.GENE_KEYS_API_URL || 'https://seismic.myhumancode.com/genekeys';
    this.timezonesApiUrl = process.env.TIMEZONES_API_URL || 'https://timezones-api.genekeys.com/geocities';
    this.translationApiUrl = process.env.TRANSLATION_API_URL || 'https://profile-translation-api.genekeys.com/genekeys';
    this.maxRetries = parseInt(process.env.GENE_KEYS_MAX_RETRIES) || 3;
    this.scrapingDelay = parseInt(process.env.GENE_KEYS_SCRAPING_DELAY) || 3000;
    
    // Create axios instance with default configuration
    this.client = axios.create({
      timeout: 60000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json, text/plain, */*',
        'Referer': 'https://genekeys.com/free-profile/',
        'Origin': 'https://genekeys.com',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Sec-Fetch-Dest': 'empty',
        'Sec-Fetch-Mode': 'cors',
        'Sec-Fetch-Site': 'cross-site'
      }
    });
  }

  /**
   * Get timezone for a given city
   * @param {string} city - City name
   * @returns {Promise<string>} - Timezone string
   */
  async getTimezoneForCity(city) {
    try {
      const response = await this.client.get(this.timezonesApiUrl, {
        params: { city }
      });
      
      if (response.data && response.data.timezone) {
        return response.data.timezone;
      }
      
      // Fallback to UTC if no timezone found
      return 'UTC';
    } catch (error) {
      console.warn(`Failed to get timezone for city ${city}:`, error.message);
      return 'UTC';
    }
  }

  /**
   * Generate Gene Keys profile from birth data
   * @param {Object} birthData - Birth data object
   * @returns {Promise<Object>} - Complete profile data
   */
  async generateProfile(birthData) {
    try {
      // Get timezone for the city
      const timezone = await this.getTimezoneForCity(birthData.city);
      
      // Prepare API data
      const apiData = {
        year: parseInt(birthData.year),
        month: parseInt(birthData.month),
        day: parseInt(birthData.day),
        hour: parseInt(birthData.hour),
        minute: parseInt(birthData.minute),
        timezone: timezone
      };

      console.log('Generating profile with data:', apiData);

      // Make API request with retry logic
      const response = await this.makeRequestWithRetry(apiData);
      
      if (!response.data) {
        throw new Error('No data received from Gene Keys API');
      }

      // Transform the response data
      const profileData = this.transformProfileData(response.data, birthData);
      
      return {
        success: true,
        data: profileData
      };

    } catch (error) {
      console.error('Error generating profile:', error);
      throw new Error(`Failed to generate profile: ${error.message}`);
    }
  }

  /**
   * Make API request with retry logic
   * @param {Object} apiData - API request data
   * @returns {Promise<Object>} - API response
   */
  async makeRequestWithRetry(apiData) {
    let lastError;
    
    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        console.log(`Attempt ${attempt}/${this.maxRetries} to generate profile`);
        
        const response = await this.client.put(this.geneKeysApiUrl, apiData, {
          headers: {
            'Content-Type': 'application/json'
          }
        });

        // Add delay between requests to respect rate limits
        if (attempt < this.maxRetries) {
          await this.delay(this.scrapingDelay);
        }

        return response;
      } catch (error) {
        lastError = error;
        console.warn(`Attempt ${attempt} failed:`, error.message);
        
        if (attempt < this.maxRetries) {
          const delayTime = this.scrapingDelay * attempt; // Exponential backoff
          console.log(`Waiting ${delayTime}ms before retry...`);
          await this.delay(delayTime);
        }
      }
    }
    
    throw lastError;
  }

  /**
   * Transform API response to application format
   * @param {Object} apiResponse - Raw API response
   * @param {Object} birthData - Original birth data
   * @returns {Object} - Transformed profile data
   */
  transformProfileData(apiResponse, birthData) {
    try {
      // Extract the main profile sections
      const personality = apiResponse.personality || [];
      const design = apiResponse.design || [];
      
      // Create the four main profile sections
      const lifeWork = this.extractGeneKeyData(personality[0], 'Life\'s Work');
      const evolution = this.extractGeneKeyData(personality[1], 'Evolution');
      const radiance = this.extractGeneKeyData(design[0], 'Radiance');
      const purpose = this.extractGeneKeyData(design[1], 'Purpose');

      return {
        name: birthData.name,
        birth_data: {
          day: birthData.day,
          month: birthData.month,
          year: birthData.year,
          hour: birthData.hour,
          minute: birthData.minute,
          city: birthData.city,
          language: birthData.language || 'English'
        },
        life_work: lifeWork,
        evolution: evolution,
        radiance: radiance,
        purpose: purpose,
        all_gene_keys: {
          personality: personality,
          design: design
        },
        chart_data: {
          bridges: apiResponse.bridges || [],
          centers: apiResponse.centers || []
        },
        spheres_content: apiResponse.spheres_content || [],
        character_type: apiResponse.character_type || {},
        planetary_data: {
          timezone: apiResponse.timezone || 'UTC',
          personality_planets: apiResponse.personality_planets || [],
          design_planets: apiResponse.design_planets || []
        },
        full_profile_data: apiResponse,
        generated_at: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error transforming profile data:', error);
      throw new Error(`Failed to transform profile data: ${error.message}`);
    }
  }

  /**
   * Extract Gene Key data from API response
   * @param {Object} geneKeyData - Raw gene key data
   * @param {string} sectionName - Name of the section
   * @returns {Object} - Formatted gene key data
   */
  extractGeneKeyData(geneKeyData, sectionName) {
    if (!geneKeyData) {
      return {
        gene_key: 'Unknown',
        name: sectionName,
        gift: 'Unknown',
        shadow: 'Unknown',
        siddhi: 'Unknown',
        planet: 'Unknown'
      };
    }

    return {
      gene_key: geneKeyData.gene_key || 'Unknown',
      name: geneKeyData.name || sectionName,
      gift: geneKeyData.gift || 'Unknown',
      shadow: geneKeyData.shadow || 'Unknown',
      siddhi: geneKeyData.siddhi || 'Unknown',
      planet: geneKeyData.planet || 'Unknown',
      description: geneKeyData.description || '',
      frequency: geneKeyData.frequency || ''
    };
  }

  /**
   * Delay execution for specified milliseconds
   * @param {number} ms - Milliseconds to delay
   * @returns {Promise<void>}
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = GeneKeysService;
