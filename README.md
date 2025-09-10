# Gene Keys Profiler API - Node.js Version

A Node.js API for generating and managing Gene Keys hologenetic profiles. This system integrates with the official Gene Keys API to provide detailed astrological and hologenetic analysis based on birth data.

## 🌟 Features

### Core Functionality
- **Complete Gene Keys Profile Generation** - Generate full hologenetic profiles using official Gene Keys API
- **Birth Data Processing** - Handle birth date, time, and location with automatic timezone detection
- **RESTful API** - Clean, well-documented API endpoints
- **Multi-language Support** - Support for 13 different languages
- **Real-time API Integration** - Direct integration with Gene Keys official endpoints
- **In-Memory Storage** - No database required, profiles stored in memory

### Profile Components
- **Life's Work** (Personality Sun) - Your primary life purpose
- **Evolution** (Personality Earth) - What you're here to learn
- **Radiance** (Design Sun) - What keeps you healthy
- **Purpose** (Design Earth) - What deeply fulfills you
- **Complete Gene Keys Data** - All 64 gene keys with detailed information
- **Chart Data** - Centers, bridges, and planetary positions
- **Character Type** - Hologenetic character analysis
- **Spheres Content** - Detailed life sphere analysis

## 🚀 Quick Start

### Prerequisites
- Node.js 18.0 or higher
- npm or yarn

### Installation

1. **Install dependencies**
```bash
npm install
```

2. **Environment setup**
```bash
cp env.example .env
```

3. **Start the application**
```bash
# Development mode with auto-restart
npm run dev

# Production mode
npm start
```

The API will be available at `http://localhost:8001`

## 📖 API Documentation

### Base URL
```
http://localhost:8001/api
```

### Authentication
No authentication required for basic functionality.

### Endpoints

#### 1. Health Check

**GET** `/health`

Check if the API is running.

**Success Response (200):**
```json
{
    "success": true,
    "message": "Gene Keys Profiler API is running",
    "timestamp": "2025-01-17T10:00:00.000Z",
    "version": "1.0.0"
}
```

#### 2. Generate Gene Keys Profile (POST)

**POST** `/api/gene-keys/submit-birth-data`

Generate a complete Gene Keys profile from birth data.

**Request Body:**
```json
{
    "name": "John Doe",
    "day": 15,
    "month": 6,
    "year": 1990,
    "hour": 14,
    "minute": 30,
    "city": "New York",
    "language": "English"
}
```

**Field Descriptions:**
- `name` (required): Full name of the person
- `day` (required): Birth day (1-31)
- `month` (required): Birth month (1-12)
- `year` (required): Birth year (1900-2100)
- `hour` (required): Birth hour (0-23)
- `minute` (required): Birth minute (0-59)
- `city` (required): Birth city name
- `language` (optional): Preferred language (defaults to "English")

**Success Response (200):**
```json
{
    "success": true,
    "data": {
        "id": 1,
        "name": "John Doe",
        "birth_data": {
            "day": 15,
            "month": 6,
            "year": 1990,
            "hour": 14,
            "minute": 30,
            "city": "New York",
            "language": "English"
        },
        "life_work": {
            "gene_key": "61.6",
            "name": "61: Sanctity",
            "gift": "Inspiration",
            "shadow": "Psychosis",
            "siddhi": "Sanctity",
            "planet": "Sun"
        },
        "evolution": {
            "gene_key": "8.5",
            "name": "8: Exquisiteness",
            "gift": "Style",
            "shadow": "Mediocrity",
            "siddhi": "Exquisiteness",
            "planet": "Moon"
        },
        "radiance": {
            "gene_key": "50.2",
            "name": "50: Harmony",
            "gift": "Equilibrium",
            "shadow": "Corruption",
            "siddhi": "Harmony",
            "planet": "Sun"
        },
        "purpose": {
            "gene_key": "3.2",
            "name": "3: Innocence",
            "gift": "Innovation",
            "shadow": "Chaos",
            "siddhi": "Innocence",
            "planet": "Earth"
        },
        "all_gene_keys": {
            "personality": [...],
            "design": [...]
        },
        "chart_data": {
            "bridges": [...],
            "centers": [...]
        },
        "spheres_content": [...],
        "character_type": {
            "type": "Projector"
        },
        "planetary_data": {
            "timezone": "America/New_York",
            "personality_planets": [...],
            "design_planets": [...]
        },
        "status": "completed",
        "created_at": "2025-01-17T10:00:00.000Z",
        "updated_at": "2025-01-17T10:00:00.000Z"
    }
}
```

#### 3. Generate Gene Keys Profile (GET)

**GET** `/api/gene-keys/submit-birth-data`

Alternative GET endpoint for profile generation (useful for testing).

**Query Parameters:**
- `name` (required): Full name
- `day` (required): Birth day
- `month` (required): Birth month
- `year` (required): Birth year
- `hour` (required): Birth hour
- `minute` (required): Birth minute
- `city` (required): Birth city
- `language` (optional): Preferred language

**Example:**
```
GET /api/gene-keys/submit-birth-data?name=John%20Doe&day=15&month=6&year=1990&hour=14&minute=30&city=New%20York&language=English
```

#### 4. Get Profile by ID

**GET** `/api/gene-keys/{id}`

Retrieve a specific profile by its ID.

**Success Response (200):**
```json
{
    "success": true,
    "data": {
        "id": 1,
        "name": "John Doe",
        "life_work": {...},
        "evolution": {...},
        "radiance": {...},
        "purpose": {...},
        "status": "completed",
        "created_at": "2025-01-17T10:00:00.000Z",
        "updated_at": "2025-01-17T10:00:00.000Z"
    }
}
```

#### 5. List All Profiles

**GET** `/api/gene-keys/`

Retrieve all generated profiles with pagination.

**Query Parameters:**
- `per_page` (optional): Number of profiles per page (default: 10, max: 100)
- `page` (optional): Page number (default: 1)

**Success Response (200):**
```json
{
    "success": true,
    "data": {
        "current_page": 1,
        "data": [
            {
                "id": 1,
                "name": "John Doe",
                "status": "completed",
                "created_at": "2025-01-17T10:00:00.000Z"
            }
        ],
        "first_page_url": "http://localhost:8000/api/gene-keys?page=1&per_page=10",
        "from": 1,
        "last_page": 1,
        "last_page_url": "http://localhost:8000/api/gene-keys?page=1&per_page=10",
        "next_page_url": null,
        "path": "http://localhost:8000/api/gene-keys",
        "per_page": 10,
        "prev_page_url": null,
        "to": 1,
        "total": 1
    }
}
```

#### 6. Delete Profile

**DELETE** `/api/gene-keys/{id}`

Delete a specific profile.

**Success Response (200):**
```json
{
    "success": true,
    "message": "Profile deleted successfully",
    "profile_id": 1
}
```

#### 7. Get Statistics

**GET** `/api/gene-keys/stats`

Get statistics about stored profiles.

**Success Response (200):**
```json
{
    "success": true,
    "data": {
        "total_profiles": 10,
        "completed_profiles": 8,
        "failed_profiles": 2,
        "pending_profiles": 0,
        "recent_profiles_24h": 3,
        "success_rate": "80.00"
    }
}
```

## ⚙️ Configuration

### Environment Variables

Create a `.env` file based on `env.example`:

```env
# Server Configuration
PORT=8001
NODE_ENV=development

# CORS Configuration
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8080

# Rate Limiting
RATE_LIMIT_MAX=100

# Gene Keys Service Configuration
GENE_KEYS_URL=https://genekeys.com/free-profile/
GENE_KEYS_MAX_RETRIES=3
GENE_KEYS_SCRAPING_DELAY=3000
GENE_KEYS_RATE_LIMIT_PER_MINUTE=10

# API Endpoints
GENE_KEYS_API_URL=https://seismic.myhumancode.com/genekeys
TIMEZONES_API_URL=https://timezones-api.genekeys.com/geocities
TRANSLATION_API_URL=https://profile-translation-api.genekeys.com/genekeys
```

## 🌍 Supported Languages

The system supports the following languages:

- English (default)
- Spanish
- French
- German
- Italian
- Portuguese
- Dutch
- Russian
- Chinese
- Japanese
- Korean
- Arabic
- Hindi

## 🧪 Testing

### Test Script

Run the comprehensive test suite:

```bash
npm test
```

This will test all endpoints and functionality.

### Manual Testing with cURL

#### Generate Profile
```bash
curl -X POST http://localhost:8001/api/gene-keys/submit-birth-data \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Smith",
    "day": 22,
    "month": 3,
    "year": 1985,
    "hour": 9,
    "minute": 15,
    "city": "London",
    "language": "English"
  }'
```

#### Get Profile
```bash
curl -X GET http://localhost:8001/api/gene-keys/1
```

#### List Profiles
```bash
curl -X GET http://localhost:8001/api/gene-keys/
```

#### Delete Profile
```bash
curl -X DELETE http://localhost:8001/api/gene-keys/1
```

## 📊 Error Handling

### Error Types

1. **Validation Errors (422)**: Invalid input data
2. **Server Errors (500)**: API failures, network issues
3. **Not Found (404)**: Profile not found
4. **Rate Limiting**: Built-in delays to respect external services

### Error Response Format

```json
{
    "success": false,
    "error": "Error message describing what went wrong",
    "errors": {
        "field_name": ["Validation error message"]
    },
    "timestamp": "2025-01-17T10:00:00.000Z"
}
```

## 🔒 Security Features

- **CORS Protection**: Configurable CORS settings
- **Input Validation**: Comprehensive validation using Joi
- **Rate Limiting**: Built-in rate limiting to prevent abuse
- **Helmet**: Security headers middleware
- **Error Handling**: Secure error responses without sensitive data exposure

## 📈 Performance

### Optimizations

- **In-Memory Storage**: Fast access to profiles without database overhead
- **Request Caching**: Built-in delays to respect external services
- **Pagination**: Efficient pagination for profile listings
- **Async/Await**: Non-blocking operations throughout

### Rate Limiting

- **3-second delay** between requests to external APIs
- **Maximum 3 retries** on failure
- **Exponential backoff** on retries
- **Configurable limits** via environment variables

## 🚀 Deployment

### Production Considerations

1. **Environment Variables**: Set all required environment variables
2. **Process Manager**: Use PM2 or similar for process management
3. **Reverse Proxy**: Use Nginx or Apache as reverse proxy
4. **SSL**: Use HTTPS in production
5. **Rate Limiting**: Adjust rate limits based on usage
6. **Monitoring**: Set up logging and monitoring

### Hosting Requirements

- **Node.js 18+**
- **Memory**: At least 512MB RAM
- **Storage**: Minimal (in-memory storage)
- **Network**: Stable internet connection for API calls

## 📝 API Examples

### JavaScript Examples

#### Generate Profile
```javascript
const response = await fetch('/api/gene-keys/submit-birth-data', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    },
    body: JSON.stringify({
        name: 'John Doe',
        day: 15,
        month: 6,
        year: 1990,
        hour: 14,
        minute: 30,
        city: 'New York',
        language: 'English'
    })
});

const result = await response.json();
console.log(result);
```

#### Get Profile
```javascript
const response = await fetch('/api/gene-keys/1');
const profile = await response.json();
console.log(profile);
```

## 🔧 Technical Architecture

### Core Components

#### 1. GeneKeysService (`services/GeneKeysService.js`)
- **API Integration**: Direct integration with Gene Keys official API
- **Timezone Detection**: Automatic timezone lookup for birth cities
- **Data Transformation**: Converts API responses to application format
- **Error Handling**: Comprehensive error handling and retry logic
- **Rate Limiting**: Built-in delays to respect external services

#### 2. Routes (`routes/geneKeys.js`)
- **RESTful API**: Complete CRUD operations
- **Validation**: Input validation with custom error messages
- **Response Formatting**: Consistent JSON responses
- **In-Memory Storage**: Temporary profile storage for immediate access

#### 3. Middleware
- **Validation**: Joi-based input validation
- **Error Handling**: Global error handling middleware
- **Security**: Helmet, CORS, and rate limiting

### API Integration

The system uses the **actual Gene Keys API endpoints**:

1. **Profile Generation**: `https://seismic.myhumancode.com/genekeys` (PUT request)
2. **Timezone Lookup**: `https://timezones-api.genekeys.com/geocities` (GET request)
3. **Gene Keys Data**: `https://profile-translation-api.genekeys.com/genekeys` (GET request)

### Data Flow

1. **User submits birth data** via API
2. **System validates input** using Joi validation
3. **Timezone is detected** using the timezones API for the birth city
4. **Gene Keys API is called** with proper format and headers
5. **Response is transformed** to application structure
6. **Profile is stored** in memory
7. **Complete profile is returned** to user

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:

1. Check the existing documentation
2. Review the test scripts
3. Check the console logs for errors
4. Verify your environment configuration

## 🔄 Changelog

### Version 1.0.0
- Initial Node.js release
- Complete Gene Keys profile generation
- RESTful API with full CRUD operations
- Multi-language support
- Comprehensive error handling
- In-memory storage
- Test suite included

---

**Gene Keys Profiler API** - Discover your hologenetic profile with precision and simplicity. 🌟