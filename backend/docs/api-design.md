# Better Bite Orlando — API Design and Reference

## Purpose

This document describes the REST API implemented for Better Bite Orlando, a Valencia College Software Development Capstone project.

The backend provides user authentication, recipe information, restaurant searches, location-based food-resource searches, contact form email delivery, and user favorites management.

External API responses are normalized into consistent objects before being returned to the frontend.

## Technology Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MySQL
- **ORM:** Prisma
- **Authentication:** HTTP-only cookies
- **Location services:** Geoapify
- **Recipes and nutrition:** Spoonacular
- **Food pantry resources:** Feeding America
- **Transactional email:** SMTP2Go

## API Base URLs

| Environment | Base URL                                |
| ----------- | --------------------------------------- |
| Development | `https://api-dev.betterbiteorlando.com` |
| Testing     | Separately configured test API          |
| Production  | Production API deployment pending       |

All endpoint paths below are relative to the API base URL.

---

## 1. Authentication

The authentication endpoints are mounted under `/auth`.

| Method | Endpoint                | Description                               |
| ------ | ----------------------- | ----------------------------------------- |
| POST   | `/auth/register`        | Register a new user                       |
| POST   | `/auth/login`           | Authenticate a user                       |
| POST   | `/auth/logout`          | Clear the authentication cookie           |
| POST   | `/auth/forgot-password` | Request a password reset email            |
| POST   | `/auth/password-reset`  | Submit a password reset                   |
| GET    | `/auth/profile`         | Retrieve the authenticated user's profile |

Authentication uses an HTTP-only cookie named `bbo_auth`.

Frontend requests requiring authenticated sessions must include credentials.

Example:

```javascript
const response = await fetch(`${API_BASE_URL}/auth/profile`, {
  credentials: "include",
});
```

Authentication request bodies and validation requirements are defined by the corresponding controller implementations.

---

## 2. Recipes

Recipe information is retrieved using Spoonacular and normalized
for the frontend.

The Recipes page uses user-initiated searches rather than
automatically retrieving recipes on initial page load. This
reduces unnecessary external API requests.

### GET /recipes

Search for recipes using optional keyword, category, dietary,
nutrition, cooking time, and budget filters.

### Query Parameters

| Parameter      | Description                                          | Default     |
| -------------- | ---------------------------------------------------- | ----------- |
| `query`        | Recipe search keyword                                | None        |
| `mealType`     | Recipe category or meal type                         | All recipes |
| `cuisine`      | Spoonacular cuisine filter                           | None        |
| `diet`         | Spoonacular dietary filter                           | None        |
| `dietaryType`  | Supported dietary preferences                        | None        |
| `maxReadyTime` | Maximum ready time in minutes                        | None        |
| `maxCarbs`     | Maximum carbohydrates in grams                       | None        |
| `minProtein`   | Minimum protein in grams                             | None        |
| `maxProtein`   | Maximum protein in grams                             | None        |
| `maxCalories`  | Maximum calories                                     | None        |
| `maxFat`       | Maximum fat in grams                                 | None        |
| `protein`      | Protein preference: 10g, 20g, 30g, or 40-50g         | None        |
| `budget`       | Maximum estimated ingredient cost per serving in USD | None        |
| `number`       | Maximum results per request, from 1 to 100           | 20          |
| `offset`       | Pagination offset, from 0 to 900                     | 0           |

### Supported Meal Types

| API Value     | Spoonacular Mapping |
| ------------- | ------------------- |
| `breakfast`   | breakfast           |
| `lunch`       | main course         |
| `dinner`      | main course         |
| `snack`       | snack               |
| `main course` | main course         |
| `side dish`   | side dish           |
| `salad`       | salad               |
| `soup`        | soup                |

Meal type values are case-insensitive. Hyphens and underscores
are normalized to spaces.

Omit the `mealType` parameter to search all recipe categories.

### Dietary Preferences

The Recipes page supports:

- Vegetarian
- Vegan
- Gluten-Free
- Low Carb
- High Protein

The frontend uses the `diet` parameter for vegetarian, vegan,
and gluten-free preferences.

Multiple dietary values can be submitted as a comma-separated
string.

Low Carb uses a maximum of 20 grams of carbohydrates.

High Protein uses a minimum of 30 grams of protein.

The `dietaryType` parameter also supports vegan, vegetarian,
high-protein, and low-carb.

### Example Requests

Search for main courses containing chicken:

```http
GET /recipes?query=chicken&mealType=main%20course&number=18&offset=0
```

Search for vegetarian side dishes:

```http
GET /recipes?mealType=side%20dish&diet=vegetarian&number=18&offset=0
```

Search for high-protein recipes ready within 30 minutes:

```http
GET /recipes?minProtein=30&maxReadyTime=30&number=18&offset=0
```

### Pagination

The Recipes page requests 18 recipes per search.

Additional results are retrieved when the user selects
Load More. The same submitted search criteria are preserved
between pagination requests.

| Page | Number | Offset |
| ---- | ------ | ------ |
| 1    | 18     | 0      |
| 2    | 18     | 18     |
| 3    | 18     | 36     |
| 4    | 18     | 54     |

The frontend prevents duplicate recipe cards and stops requesting
additional pages when no more results are available or the
maximum supported offset is reached.

### Search Response

The recipe search endpoint returns an object containing:

| Field                  | Description                                          |
| ---------------------- | ---------------------------------------------------- |
| `results`              | Array of normalized recipe objects                   |
| `offset`               | Current result offset                                |
| `number`               | Number of recipes returned                           |
| `upstreamTotalResults` | Total matching results reported by Spoonacular       |
| `metadata`             | Nutrition, protein, and budget filtering information |

Budget filtering is applied to the returned page. The upstream
total may therefore differ from the number of recipes satisfying
the budget filter.

### GET /recipes/:id

Retrieve detailed information for a recipe using its
Spoonacular recipe ID.

The response may include nutritional information, serving
count, ingredients, dietary properties, Health Score,
and preparation instructions.

### Example Normalized Recipe

```json
{
  "id": 101,
  "title": "Healthy Chicken Bowl",
  "image": "https://example.com/chicken.jpg",
  "readyInMinutes": 30,
  "servings": 4,
  "source": "Example Recipe Source",
  "healthScore": 90,
  "ingredients": [
    {
      "id": 5006,
      "name": "chicken breast",
      "original": "1 pound chicken breast",
      "amount": 1,
      "unit": "pound"
    }
  ],
  "nutrition": {
    "calories": 450,
    "protein": 35,
    "carbs": 40,
    "fat": 12,
    "saturatedFat": null,
    "sugar": 6
  },
  "instructions": [
    {
      "number": 1,
      "step": "Cook the chicken."
    }
  ],
  "dietary": {
    "vegetarian": false,
    "vegan": false,
    "glutenFree": true,
    "ketogenic": false
  }
}
```

This is an illustrative normalized object, not a guaranteed
response for every recipe or endpoint.

### Health Score

The `healthScore` field is supplied by Spoonacular.

Better Bite Orlando does not calculate its own Health Score.

The frontend displays valid numeric scores between 0 and 100
with the attribution "Score provided by Spoonacular."

Missing or invalid scores are not displayed.

The Health Score is informational and is not a personalized
medical or dietary recommendation.

### Frontend Search Behavior

- No general recipe search occurs on initial page load.
- Saved dietary preferences initialize supported search controls.
- Search requests occur when the user submits the search form.
- Sorting applies to currently loaded recipes.
- Clear Filters resets the search criteria and results.
- Opening a saved recipe retrieves the individual recipe
  without initiating a general search.
- Loading, empty results, and API errors are communicated
  through accessible status messages.

### Input Validation

- The `number` parameter must be an integer from 1 to 100.
- The `offset` parameter must be an integer from 0 to 900.
- Numeric nutrition and budget filters cannot be negative.
- Unsupported meal types return HTTP 400.
- Minimum protein cannot exceed maximum protein.
- Recipe IDs must be positive safe integers.
- Geographic search parameters are not supported for recipes.

### HTTP Status Codes

| Status | Description                                        |
| ------ | -------------------------------------------------- |
| 200    | Successful recipe retrieval                        |
| 400    | Invalid search parameter or recipe ID              |
| 404    | Recipe not found                                   |
| 429    | API rate limit exceeded                            |
| 500    | Missing API configuration or internal server error |
| 502    | External recipe provider request failed            |

Recipe creation, updating, and deletion are not exposed by
the current recipe router.

---

## 3. Restaurants

### GET /places/restaurants

Retrieve restaurant locations through Geoapify.

Restaurant information is normalized before being returned to the frontend.

### Example Restaurant Object

```json
{
  "id": "restaurant123",
  "name": "Healthy Cafe",
  "address": "123 Main St, Orlando, FL",
  "latitude": 28.5,
  "longitude": -81.3,
  "website": "https://example.com",
  "openingHours": "Mo-Fr 09:00-21:00",
  "cuisine": "healthy",
  "dietaryOptions": ["vegan", "vegetarian"],
  "menuUrl": null
}
```

This example illustrates the normalized fields. Actual values depend on Geoapify's available location data.

---

## 4. Food Resources

### GET /places/groceries

This endpoint searches for grocery stores, farmers' markets, and food pantries.

Multiple resource categories can be requested in a single call.

### Query Parameters

| Parameter     | Description                            |
| ------------- | -------------------------------------- |
| `types`       | Comma-separated resource categories    |
| `location`    | ZIP code or address                    |
| `zip`         | Alternative ZIP-code input             |
| `lat`         | Search origin latitude                 |
| `lon`         | Search origin longitude                |
| `maxDistance` | Maximum distance in miles              |
| `limit`       | Geoapify result limit                  |
| `category`    | Optional grocery Geoapify category     |
| `conditions`  | Optional Geoapify conditions parameter |

Supported resource categories:

- `groceries`
- `farmers-markets`
- `food-pantries`

### Example Request

```http
GET /places/groceries?types=groceries,farmers-markets,food-pantries&location=32801&maxDistance=30
```

### Example Grocery Object

```json
{
  "id": "store123",
  "name": "Healthy Market",
  "address": "456 Orange Ave, Orlando, FL",
  "latitude": 28.54,
  "longitude": -81.38,
  "website": "https://example.com",
  "openingHours": "Mo-Sa 08:00-22:00",
  "categories": ["commercial.supermarket"],
  "type": "grocery",
  "distanceMiles": 2.4
}
```

### Farmers' Markets

Farmers' market searches use Geoapify's `commercial.marketplace` category.

The backend performs separate name searches.

Results are combined and deduplicated using Geoapify place IDs.

The backend returns these locations using the existing `farmers-market` type.

Inclusion in search results does not guarantee produce availability.

### Food Pantries

Food pantry information is retrieved through Feeding America and normalized by the backend.

The normalized object may include:

- ID
- Name
- Description
- Address
- Latitude and longitude
- URL
- Associated organizations
- Resource type

### Provider Failure Handling

The combined food-resource endpoint uses independent provider requests.

If one provider fails, successful results from other providers can still be returned.

If all requested providers fail, the endpoint returns an error.

The current endpoint returns a combined array and does not necessarily report partial provider failures to the frontend.

---

## 5. Location and Distance Filtering

Location-based searches support ZIP codes, addresses, or latitude and longitude.

Geoapify provides forward geocoding for textual locations.

Distances are expressed in miles in the Better Bite Orlando API.

Geoapify's circular geographic filters use meters, so the backend converts miles to meters when constructing requests.

The backend also calculates distances between the search origin and returned location coordinates.

---

## 6. Data Normalization

The backend normalization utilities provide consistent response fields across external data providers.

The implementation includes normalizers for:

- Restaurants
- Recipes
- Grocery stores
- Farmers' markets
- Food pantries

Normalization helps keep frontend components independent of third-party API response formats.

Some fields may be null or unavailable when the external provider does not supply the information.

---

## 7. Error Handling and Security

The API includes:

- Input validation
- Authentication handling
- Rate-limiting middleware
- Server-side external API credentials
- HTTP status codes and JSON error responses
- Independent handling of food-resource provider failures

API keys and other credentials are stored in environment configuration and must not be committed to GitHub.

Authentication cookies and CORS configuration are managed by the Express backend.

---

## 8. Favorites

The Favorites API allows authenticated users to save and manage
grocery stores, farmers' markets, food pantries, restaurants,
and recipes.

Favorites are stored in MySQL and associated with the
authenticated user's account.

### Authentication

All Favorites endpoints require a valid `bbo_auth` cookie.

Frontend requests must include `credentials: "include"`.

The authenticated user ID is determined by the backend.
A user ID supplied in the request body is not used.

Users can only retrieve and delete their own favorites.

### Endpoints

| Method | Endpoint                     | Description                     |
| ------ | ---------------------------- | ------------------------------- |
| GET    | `/favorites`                 | Retrieve all favorites          |
| GET    | `/favorites?type=grocery`    | Retrieve grocery favorites      |
| GET    | `/favorites?type=restaurant` | Retrieve restaurant favorites   |
| GET    | `/favorites?type=recipe`     | Retrieve recipe favorites       |
| GET    | `/favorites/:id`             | Retrieve an individual favorite |
| POST   | `/favorites`                 | Save a favorite                 |
| DELETE | `/favorites/:id`             | Remove a favorite               |

Favorites are returned in descending creation-date order.

The `:id` parameter represents the internal Favorites database
record ID, not the external provider's item ID.

### POST /favorites

Save an item to the authenticated user's favorites.

#### Request Fields

| Field          | Type              | Required | Description                    |
| -------------- | ----------------- | -------- | ------------------------------ |
| itemType       | String            | Yes      | grocery, restaurant, or recipe |
| itemSubtype    | String            | No       | Grocery resource subtype       |
| sourceProvider | String            | Yes      | External data provider         |
| externalItemId | String or integer | Yes      | External provider's item ID    |
| itemName       | String            | Yes      | Display name or recipe title   |
| address        | String            | No       | Location address               |
| latitude       | Number            | No       | Location latitude              |
| longitude      | Number            | No       | Location longitude             |
| imageUrl       | String            | No       | HTTP or HTTPS image URL        |

Supported grocery subtypes:

- `grocery-store`
- `farmers-market`
- `food-pantry`

The `itemSubtype` field should be omitted or null for
restaurant and recipe favorites.

#### Example Grocery Favorite Request

```json
{
  "itemType": "grocery",
  "itemSubtype": "grocery-store",
  "sourceProvider": "geoapify",
  "externalItemId": "store123",
  "itemName": "Healthy Market",
  "address": "456 Orange Ave, Orlando, FL",
  "latitude": 28.54,
  "longitude": -81.38
}
```

#### Example Recipe Favorite Request

```json
{
  "itemType": "recipe",
  "sourceProvider": "spoonacular",
  "externalItemId": "634476",
  "itemName": "BBQ Chicken",
  "imageUrl": "https://img.spoonacular.com/recipes/634476-312x231.jpg"
}
```

#### Example Successful Response

HTTP 201 Created

```json
{
  "status": "success",
  "data": {
    "id": 10,
    "itemType": "recipe",
    "itemSubtype": null,
    "sourceProvider": "spoonacular",
    "externalItemId": "634476",
    "itemName": "BBQ Chicken",
    "address": null,
    "latitude": null,
    "longitude": null,
    "imageUrl": "https://img.spoonacular.com/recipes/634476-312x231.jpg",
    "createdAt": "2026-11-25T15:44:44.000Z"
  }
}
```

### GET /favorites

Retrieve the authenticated user's favorites.

The optional `type` query parameter filters the results by
grocery, restaurant, or recipe.

The response contains a `status` field and a `data` array
of favorite objects.

An account without favorites returns:

```json
{
  "status": "success",
  "data": []
}
```

### GET /favorites/:id

Retrieve an individual favorite using its internal database ID.

The response contains the favorite object in the `data` field.

A nonexistent favorite or a favorite owned by another user
returns HTTP 404.

### DELETE /favorites/:id

Remove a favorite using its internal database ID.

#### Example Successful Response

HTTP 200 OK

```json
{
  "status": "success",
  "message": "Favorite removed"
}
```

### Provider Mapping

The following provider values are the standard conventions
for frontend Favorites integration.

| Search Result   | itemType   | itemSubtype    | sourceProvider  |
| --------------- | ---------- | -------------- | --------------- |
| Grocery store   | grocery    | grocery-store  | geoapify        |
| Farmers' market | grocery    | farmers-market | geoapify        |
| Food pantry     | grocery    | food-pantry    | feeding-america |
| Restaurant      | restaurant | null           | geoapify        |
| Recipe          | recipe     | null           | spoonacular     |

The grocery search response uses `grocery` as its resource
type. Map this value to `grocery-store` when saving a favorite.

The recipe `source` field identifies the recipe publisher,
not the Favorites source provider.

### Search Result Field Mapping

| Favorites Field | Location Search Result | Recipe Search Result |
| --------------- | ---------------------- | -------------------- |
| externalItemId  | String(item.id)        | String(item.id)      |
| itemName        | item.name              | item.title           |
| address         | item.address           | null                 |
| latitude        | item.latitude          | null                 |
| longitude       | item.longitude         | null                 |
| imageUrl        | null                   | item.image           |

External identifiers are stored and returned as strings,
including numeric Spoonacular and Feeding America IDs.

Do not enable saving for search results without a valid
identifier or display name.

### Matching Favorites to Search Results

A saved favorite is uniquely identified by the combination of:

- itemType
- sourceProvider
- externalItemId

The frontend should retrieve the user's favorites and match
search results against these three fields.

```javascript
const favorite = favorites.find(
  (saved) =>
    saved.itemType === itemType &&
    saved.sourceProvider === sourceProvider &&
    saved.externalItemId === String(item.id),
);

const isFavorite = Boolean(favorite);
```

Use `favorite.id` when removing a saved favorite.

Do not use the external provider ID in the DELETE endpoint.

### Frontend Request Examples

#### Retrieve Favorites

```javascript
const response = await fetch(`${API_BASE_URL}/favorites`, {
  credentials: "include",
});

if (!response.ok) {
  throw new Error("Unable to retrieve favorites");
}

const result = await response.json();
const favorites = result.data;
```

#### Save a Favorite

```javascript
const response = await fetch(`${API_BASE_URL}/favorites`, {
  method: "POST",
  credentials: "include",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify(favoritePayload),
});

const result = await response.json();

if (!response.ok) {
  throw new Error(result.error || "Unable to save favorite");
}

const savedFavorite = result.data;
```

#### Remove a Favorite

```javascript
const response = await fetch(`${API_BASE_URL}/favorites/${favorite.id}`, {
  method: "DELETE",
  credentials: "include",
});

if (!response.ok) {
  throw new Error("Unable to remove favorite");
}
```

### HTTP Status Codes

| Status | Description                                  |
| ------ | -------------------------------------------- |
| 200    | Successful retrieval or deletion             |
| 201    | Favorite successfully created                |
| 400    | Invalid request data, filter, or favorite ID |
| 401    | Missing or invalid authentication            |
| 404    | Favorite not found or not owned by the user  |
| 409    | Favorite already exists                      |
| 429    | API rate limit exceeded                      |
| 500    | Internal server or database error            |

### Input Validation

- Required text fields must contain nonempty values.
- External IDs must be strings or safe integers.
- Source provider names cannot exceed 50 characters.
- External IDs and item names cannot exceed 255 characters.
- Addresses cannot exceed 255 characters.
- Image URLs cannot exceed 500 characters.
- Image URLs must use HTTP or HTTPS.
- Latitude must be between -90 and 90.
- Longitude must be between -180 and 180.
- Internal favorite IDs must be positive integers no greater
  than 2147483647.

### Database and Security

Favorites are stored in the `user_favorites` table.

A database unique constraint prevents duplicate favorites
for the same user, item type, source provider, and external ID.

Different users may save the same external item.

Favorites are automatically removed when the associated
user account is deleted.

Saved favorites contain basic display information rather
than complete external provider responses.

The frontend must safely render externally supplied text
and URLs.

### Database Deployment

The database migration is located at:

`backend/database/migrations/001_update_user_favorites.sql`

Back up the target database and verify that the legacy
Favorites table is empty before applying this migration.

If existing favorites are present, prepare a data-preserving
migration instead.

Do not execute the complete development SQL schema against
an existing populated database.

---

## 9. User Profile and Account Management

The account management API allows authenticated users to retrieve and update their personal information, dietary preferences, notification preferences, and account password.

### Authentication

All account management endpoints require a valid `bbo_auth` HTTP-only authentication cookie.

Frontend requests must include `credentials: "include"`.

The PATCH endpoints use the shared `requireAuth` middleware to verify authentication and identify the current user.

### Endpoints

| Method | Endpoint              | Description                                         |
| ------ | --------------------- | --------------------------------------------------- |
| GET    | `/auth/profile`       | Retrieve account information and preferences        |
| PATCH  | `/auth/profile`       | Update personal information and dietary preferences |
| PATCH  | `/auth/notifications` | Update notification preferences                     |
| PATCH  | `/auth/password`      | Change the account password                         |

### GET /auth/profile

Returns the authenticated user's profile, dietary preferences, and notification preferences. Default preference values are returned when no preference record exists.

#### Example Successful Response

```json
{
  "status": "success",
  "data": {
    "user": {
      "id": 1,
      "firstName": "Test",
      "lastName": "User",
      "email": "test@example.com",
      "zipcode": "32801",
      "dietaryPreferences": {
        "vegetarian": false,
        "vegan": false,
        "glutenFree": false,
        "organic": false,
        "lowCarb": false,
        "highProtein": false
      },
      "notificationPreferences": {
        "emailNotifications": true,
        "recipeRecommendations": true,
        "localFoodEvents": false,
        "newResources": true
      }
    }
  }
}
```

### PATCH /auth/profile

Updates the authenticated user's first name, last name, ZIP code, and optional dietary preferences.

#### Example Request

```json
{
  "firstName": "Test",
  "lastName": "User",
  "zipcode": "32801",
  "dietaryPreferences": {
    "vegetarian": true,
    "vegan": false,
    "glutenFree": true,
    "organic": false,
    "lowCarb": false,
    "highProtein": true
  }
}
```

#### Input Validation

- First and last names are required and limited to 50 characters each.
- ZIP code must contain exactly five digits.
- Dietary preferences are optional.
- When provided, all six dietary preference values must be Boolean.
- The account email address is not editable through this endpoint.

Profile and dietary preference updates are performed within a database transaction.

Saved dietary preferences are used to initialize supported filters on the Recipes and Restaurants pages. Users may adjust these filters during individual searches.

### PATCH /auth/notifications

Saves the authenticated user's notification preferences.

#### Example Request

```json
{
  "notificationPreferences": {
    "emailNotifications": true,
    "recipeRecommendations": true,
    "localFoodEvents": false,
    "newResources": true
  }
}
```

All four notification settings are required and must be Boolean values.

Notification preferences are stored for future notification functionality. Saving these settings does not initiate automated notification delivery.

### PATCH /auth/password

Changes the authenticated user's password after validating the current password.

#### Example Request

```json
{
  "currentPassword": "ExampleOldPassword123",
  "newPassword": "ExampleNewPassword456",
  "confirmPassword": "ExampleNewPassword456"
}
```

#### Password Validation and Security

- All three password fields are required.
- The current password must match the stored password hash.
- The new password must contain at least 12 characters.
- The new password must not exceed 72 UTF-8 bytes.
- The new password and confirmation must match.
- The current password cannot be reused.
- Passwords are hashed using bcrypt.
- Existing password reset tokens are cleared after a successful change.
- Password change requests are limited to five attempts per authenticated user within 15 minutes.
- Existing authentication tokens are not automatically revoked by a password change.

### HTTP Status Codes

| Status | Description                                 |
| ------ | ------------------------------------------- |
| 200    | Request completed successfully              |
| 400    | Invalid input or incorrect current password |
| 401    | Missing or invalid authentication           |
| 409    | Concurrent password modification            |
| 429    | Rate limit exceeded                         |
| 500    | Internal server error                       |

### Database and Preference Persistence

Account preferences are stored in the `user_preferences` table.

A unique constraint on `user_id` enforces a maximum of one preference record per user.

Preference records are created or updated using Prisma upsert operations. Dietary and notification preferences can be updated independently without overwriting unrelated settings.

Temporary database conflicts are retried up to three total attempts.

The existing foreign key relationship ensures preference records are deleted when the associated user is deleted.

### Database Deployment

The following migration is required before deploying the updated account management API:

`backend/database/migrations/002_update_user_preferences.sql`

The migration adds:

- `is_organic`
- `is_low_carb`
- `local_food_events`
- Unique constraint `user_preferences_unique_user`

The Prisma schema and database reference schema must remain synchronized with the migration.

Back up the target database and verify that no duplicate preference records exist before applying the migration. Regenerate Prisma Client before restarting the API service.
