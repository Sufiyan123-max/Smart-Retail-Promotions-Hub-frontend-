# Backend API Reference (copied from user)

Base URL (development): `http://127.0.0.1:8000`

Authentication
-- All campaign management endpoints are protected by a simple API key header.
-- Header name: `X-API-Key`
-- Default (development) value used in code: `supersecretapikey` (replace in `main.py` with a secure value in production).

Common headers
- `Content-Type: application/json` (for JSON bodies)
- `X-API-Key: <your-api-key>` (for protected endpoints)

Models

Campaign (fields stored in the `campaigns` table):
- `campaign_id` (integer, auto-increment primary key)
- `name` (string)
- `description` (text)
- `start_date` (date, YYYY-MM-DD)
- `end_date` (date, YYYY-MM-DD)
- `discount_type` (string, e.g. "percent", "fixed")
- `discount_value` (number)
- `status` (string, e.g. "Draft", "Live")

Endpoints

1) Health
- Method: GET
- Path: `/health`
- Auth: none
- Description: Simple health check for the server.
- Response example:

  {
    "status": "ok"
  }

2) List campaigns
- Method: GET
- Path: `/campaigns`
- Auth: `X-API-Key` required
- Description: Returns an array of campaigns.
- Response example:

  [
    {
      "campaign_id": 1,
      "name": "Spring Sale",
      "description": "Discounts on spring items",
      "start_date": "2025-04-01",
      "end_date": "2025-04-30",
      "discount_type": "percent",
      "discount_value": 20.0,
      "status": "Draft"
    }
  ]

3) Get campaign by ID
- Method: GET
- Path: `/campaigns/{campaign_id}`
- Auth: `X-API-Key` required
- Description: Retrieve one campaign by its ID.
- Success response: campaign object (200)
- Error responses:
  - 404 Not Found — if campaign_id doesn't exist

4) Create campaign
- Method: POST
- Path: `/campaigns`
- Auth: `X-API-Key` required
- Body (JSON):

  {
    "name": "Summer Promo",
    "description": "...",
    "start_date": "2025-06-01",
    "end_date": "2025-06-30",
    "discount_type": "fixed",
    "discount_value": 15.5,
    "status": "Draft"
  }

- Notes: `start_date` and `end_date` accept `YYYY-MM-DD` strings and are optional.
- Success response: created campaign object (201/200 with the full record including `campaign_id`).

5) Update campaign
- Method: PUT
- Path: `/campaigns/{campaign_id}`
- Auth: `X-API-Key` required
- Body: partial or full JSON of the updatable fields (same as create). Only provided fields are updated.
- Error responses: 404 Not Found if the campaign doesn't exist.
- Success response: updated campaign object.

6) Delete campaign
- Method: DELETE
- Path: `/campaigns/{campaign_id}`
- Auth: `X-API-Key` required
- Success response: 204 No Content
- Error responses: 404 Not Found if the campaign doesn't exist.

7) Publish campaign (generate public URL + QR code)
- Method: POST
- Path: `/publishCampaign/{campaign_id}`
- Auth: `X-API-Key` required
- Description: Marks the campaign `status` to `Live`, generates a mock public URL (`https://example.com/campaigns/{id}`) and a QR code image saved under the server's `static/` directory.
- Success response example:

  {
    "public_url": "https://example.com/campaigns/1",
    "qr_code_path": "static/campaign_1_qr.png"
  }

- Notes:
  - The returned `qr_code_path` is a local file path relative to the project root. If you want to serve QR codes publicly, mount `static/` as a static files directory in the app or serve via your web server.

Error handling and status codes
- 200 OK — successful requests returning JSON objects or arrays.
- 201 Created — creation requests (the current implementation returns the object; adapt status code if needed).
- 204 No Content — successful DELETE requests.
- 401 Unauthorized — missing or invalid `X-API-Key`.
- 404 Not Found — campaign with specified id does not exist.

How to run the server (dev)

1) Create & activate venv:

```cmd
cd /d "c:\Users\sifiy\OneDrive\Desktop\backend"
python -m venv .venv
.venv\Scripts\activate
```

2) Install dependencies:

```cmd
pip install -r requirements.txt
```

3) Start server:

```cmd
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

Example curl requests

- Health:

```cmd
curl http://127.0.0.1:8000/health
```

- Create campaign:

```cmd
curl -X POST http://127.0.0.1:8000/campaigns -H "Content-Type: application/json" -H "X-API-Key: supersecretapikey" -d "{\"name\":\"Spring Sale\",\"description\":\"Discounts\",\"start_date\":\"2025-04-01\",\"end_date\":\"2025-04-30\",\"discount_type\":\"percent\",\"discount_value\":20}"
```

- List campaigns:

```cmd
curl -H "X-API-Key: supersecretapikey" http://127.0.0.1:8000/campaigns
```

- Publish campaign (id = 1):

```cmd
curl -X POST -H "X-API-Key: supersecretapikey" http://127.0.0.1:8000/publishCampaign/1
```

Frontend integration notes
- Include `X-API-Key` header on every request that modifies or reads campaigns. For security, do not hard-code production API keys into frontend code — use a secure backend or proxy.
- API responses are plain JSON. The frontend should parse `public_url` and optionally request `qr_code_path` if you serve static files.

Optional improvements to integrate with front-end
- Mount `static/` in FastAPI (e.g., `app.mount("/static", StaticFiles(directory="static"), name="static")`) so the `qr_code_path` becomes accessible via `http://host/static/…`.
- Add pagination, filtering, and sorting to `GET /campaigns`.
- Replace API key header with JWT / OAuth2 for user-based permissions.
- Add input validation and more explicit response status codes (201 on create, etc.).

Contact
- If you want I can add generated example Postman collection, or TypeScript/axios frontend snippets to make integration trivial.

use this api
