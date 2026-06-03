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
   * Uses API first, falls back to local mapping for known cities
   * @param {string} city - City name
   * @returns {Promise<string>} - Timezone string
   */
  async getTimezoneForCity(city) {
    // 本地城市→时区映射表（覆盖常见中国城市及GeneKeys API可能遗漏的城市）
    const CITY_TZ_MAP = {
      // 中国主要城市
      'beijing': 'Asia/Shanghai', 'shanghai': 'Asia/Shanghai',
      'guangzhou': 'Asia/Shanghai', 'shenzhen': 'Asia/Shanghai',
      'chengdu': 'Asia/Shanghai', 'chongqing': 'Asia/Shanghai',
      'hangzhou': 'Asia/Shanghai', 'nanjing': 'Asia/Shanghai',
      'wuhan': 'Asia/Shanghai', 'xian': 'Asia/Shanghai',
      'tianjin': 'Asia/Shanghai', 'suzhou': 'Asia/Shanghai',
      'changsha': 'Asia/Shanghai', 'zhengzhou': 'Asia/Shanghai',
      'jinan': 'Asia/Shanghai', 'qingdao': 'Asia/Shanghai',
      'dalian': 'Asia/Shanghai', 'xiamen': 'Asia/Shanghai',
      'fuzhou': 'Asia/Shanghai', 'kunming': 'Asia/Shanghai',
      'guiyang': 'Asia/Shanghai', 'nanning': 'Asia/Shanghai',
      'haikou': 'Asia/Shanghai', 'sanya': 'Asia/Shanghai',
      'harbin': 'Asia/Shanghai', 'changchun': 'Asia/Shanghai',
      'shenyang': 'Asia/Shanghai', 'lanzhou': 'Asia/Shanghai',
      'xining': 'Asia/Shanghai', 'yinchuan': 'Asia/Shanghai',
      'huhehaote': 'Asia/Shanghai', 'lasa': 'Asia/Shanghai',
      'urumqi': 'Asia/Urumqi', 'wulumuqi': 'Asia/Urumqi',
      'taipei': 'Asia/Taipei', 'hong kong': 'Asia/Hong_Kong',
      'hongkong': 'Asia/Hong_Kong', 'macau': 'Asia/Macau', 'macao': 'Asia/Macau',
      // 用户测试过的城市
      'jingzhou': 'Asia/Shanghai', 'yichang': 'Asia/Shanghai',
      'xiangyang': 'Asia/Shanghai', 'huanggang': 'Asia/Shanghai',
      'shiyan': 'Asia/Shanghai', 'jingmen': 'Asia/Shanghai',
      'ezhou': 'Asia/Shanghai', 'xiaogan': 'Asia/Shanghai',
      'huangshi': 'Asia/Shanghai', 'xianning': 'Asia/Shanghai',
      'suizhou': 'Asia/Shanghai', 'enshi': 'Asia/Shanghai',
      // 国际主要城市
      'new york': 'America/New_York', 'los angeles': 'America/Los_Angeles',
      'chicago': 'America/Chicago', 'london': 'Europe/London',
      'paris': 'Europe/Paris', 'berlin': 'Europe/Berlin',
      'tokyo': 'Asia/Tokyo', 'seoul': 'Asia/Seoul',
      'singapore': 'Asia/Singapore', 'sydney': 'Australia/Sydney',
      'melbourne': 'Australia/Melbourne', 'moscow': 'Europe/Moscow',
      'dubai': 'Asia/Dubai', 'mumbai': 'Asia/Kolkata',
      'toronto': 'America/Toronto', 'vancouver': 'America/Vancouver',
    };

    const cityLower = city.toLowerCase().trim();

    // 1. 优先尝试 GeneKeys 官方时区 API
    try {
      const response = await this.client.get(this.timezonesApiUrl, {
        params: { city }
      });

      if (response.data && response.data.timezone && response.data.timezone !== 'UTC') {
        console.log(`Timezone from API for "${city}": ${response.data.timezone}`);
        return response.data.timezone;
      }
      // API returned UTC or no timezone → check local map
      console.log(`API returned ${response.data?.timezone || 'no timezone'} for "${city}", checking local map...`);
    } catch (error) {
      console.warn(`Failed to get timezone from API for "${city}": ${error.message}, checking local map...`);
    }

    // 2. 检查本地映射表
    if (CITY_TZ_MAP[cityLower]) {
      console.log(`Timezone from local map for "${city}": ${CITY_TZ_MAP[cityLower]}`);
      return CITY_TZ_MAP[cityLower];
    }

    // 3. 模糊匹配：检查城市名是否包含已知键
    for (const [key, tz] of Object.entries(CITY_TZ_MAP)) {
      if (cityLower.includes(key) || key.includes(cityLower)) {
        console.log(`Timezone from fuzzy match for "${city}": ${tz} (matched key: ${key})`);
        return tz;
      }
    }

    // 4. 中国城市启发式判断：如果输入看起来像中文拼音城市，默认 Asia/Beijing
    // 常见中国拼音模式：不含空格、长度2-10字符、以元音或常见辅音结尾
    const chineseCityPattern = /^[a-z]{2,10}$/;
    if (chineseCityPattern.test(cityLower) && !/^(new|los|san|rio|abu|hong|kuala|buenos)/.test(cityLower)) {
      console.log(`Assuming Asia/Beijing for likely Chinese city: "${city}"`);
      return 'Asia/Beijing';
    }

    // 5. 最终fallback
    console.warn(`Could not determine timezone for "${city}", falling back to UTC`);
    return 'UTC';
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
      const geneKeys = apiResponse.geneKeys || {};
      const personality = geneKeys.personality || [];
      const design = geneKeys.design || [];
      
      // Create the four main profile sections (Gene Keys official mapping)
      // Radiance (唤醒): Personality Sun
      // Life's Work (生命工作): Design Venus  
      // Evolution (进化/珍珠): Design Mars
      // Purpose (使命): Design Uranus
      const radiance = this.extractGeneKeyData(personality[0], 'Radiance');
      const lifeWork = this.extractGeneKeyData(design[3], 'Life\'s Work');
      const evolution = this.extractGeneKeyData(design[4], 'Evolution');
      const purpose = this.extractGeneKeyData(design[7], 'Purpose');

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
    if (!geneKeyData || !geneKeyData.information) {
      return {
        gene_key: 'Unknown',
        name: sectionName,
        gift: 'Unknown',
        shadow: 'Unknown',
        siddhi: 'Unknown',
        planet: 'Unknown'
      };
    }

    var info = geneKeyData.information;
    var gk = info.gk || {};
    var planetName = (geneKeyData.planet && geneKeyData.planet.name) || 'Unknown';

    return {
      gene_key: String(geneKeyData.geneKey || 'Unknown'),
      name: info.name || sectionName,
      gift: gk.gift || 'Unknown',
      shadow: gk.shadow || 'Unknown',
      siddhi: gk.siddhi || 'Unknown',
      planet: planetName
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
