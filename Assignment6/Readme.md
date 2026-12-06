
# Assignment 06 — AI Shopping Advisor and Market Comparison Agent

## Overview

An AI-powered shopping assistant built using Node.js, Express.js, LangChain, Google Gemini and Tavily Search.

The application helps customers find products within their budget, check stock availability, filter products by specifications and compare internal store prices with external market offers.

The agent automatically selects internal tools, external search or direct model responses depending on the user's question.

## Features

- Natural-language product recommendations.
- Internal product catalogue lookup.
- Category, budget and RAM-based filtering.
- Stock availability checking.
- External market research using Tavily.
- Source URL verification.
- Automatic multi-tool selection.
- Combined product price calculation (Bonus).
- Zod schema validation.
- Input validation and error handling.

## Technology Stack

- Node.js
- Express.js
- LangChain
- Google Gemini
- Tavily Search
- Zod
- dotenv
- Postman

## Project Structure

```text
Assignment6/
├── index.js
├── llm.js
├── data.js
├── calculations.js
├── tools.js
├── search.js
├── agent.js
├── test.js
├── .env
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Installation and Setup

### 1. Install Dependencies

```bash
npm install
```

Alternatively:

```bash
npm install express dotenv langchain @langchain/google @langchain/core @langchain/tavily zod
```

### 2. Configure Environment Variables

Create a `.env` file in the project root.

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_supported_gemini_model
TAVILY_API_KEY=your_tavily_api_key
PORT=3005
```

API keys can be obtained from:

- Google Gemini: https://aistudio.google.com/apikey
- Tavily: https://app.tavily.com/

Ensure `.env` and `node_modules/` are included in `.gitignore`.

### 3. Run Business Logic and Tool Tests

```bash
node test.js
```

### 4. Start the Server

```bash
node index.js
```

The server runs at `http://localhost:3005`.

## Internal Product Catalogue

All store prices and stock quantities are fictional. Prices are recorded in INR.

| Product | Category | Price (INR) | RAM | Stock |
|---------|----------|------------:|-----|------:|
| Lenovo IdeaPad | Laptop | 45,000 | 8GB | 8 |
| ASUS Vivobook | Laptop | 55,000 | 16GB | 5 |
| MacBook Air | Laptop | 90,000 | 16GB | 3 |
| Dell Inspiron | Laptop | 60,000 | 16GB | 0 |
| Logitech Mouse | Accessories | 1,500 | N/A | 20 |
| Mechanical Keyboard | Accessories | 3,500 | N/A | 12 |

## Agent Tools

| Tool | Type | Purpose |
|------|------|---------|
| search_product | Custom | Retrieves product information |
| filter_products | Custom | Filters by category, budget and RAM |
| check_stock | Custom | Checks product availability |
| Tavily Search | External | Retrieves external prices and specifications |
| calculate_bundle | Custom (Bonus) | Calculates combined prices and checks budget and stock |

All custom tools use Zod schemas for input validation.

Product filtering, stock verification and bundle calculations are performed using deterministic JavaScript functions rather than LLM-generated calculations.

## API Documentation

**Endpoint:** `POST /shopping/chat`

**URL:** `http://localhost:3005/shopping/chat`

**Content-Type:** `application/json`

### Sample Request

```json
{
    "prompt": "Recommend an available 16GB laptop within INR 60,000."
}
```

### Example Response

```json
{
    "response": "The ASUS Vivobook costs INR 55,000, has 16GB RAM and is available with 5 units in stock."
}
```

### HTTP Status Codes

| Status | Description |
|--------|-------------|
| 200 | Response generated successfully |
| 400 | Invalid or missing prompt |
| 502 | Model, search or tool execution failure |

Only the final natural-language response is returned to the client.

## Application Architecture

```mermaid
flowchart TD
    A[User Question] --> B[Express API]
    B --> C[Input Validation]
    C --> D[LangChain Agent]
    D --> E[Gemini Model]
    E --> F[Internal Custom Tools]
    E --> G[Tavily Search]
    F --> H[JavaScript Business Logic]
    H --> E
    G --> E
    E --> I[Final Response]
    I --> J[Source Verification]
    J --> K[JSON Output]
```

The agent automatically selects the appropriate execution path:

- Internal store questions use custom tools.
- External market comparisons use internal tools and Tavily.
- General knowledge questions can be answered directly.

## Postman Testing Results

### Test 1 — Product Price Lookup

```json
{
    "prompt": "Price of MacBook Air?"
}
```

**Expected Result:** Internal store price of INR 90,000.

![alt text](<Screenshot 2026-12-06 at 4.32.37 PM.png>)

### Test 2 — Budget Filtering

```json
{
    "prompt": "Laptops under or equal to INR 60,000?"
}
```

**Expected Result:** Lenovo IdeaPad, ASUS Vivobook and Dell Inspiron, with their prices and stock availability. Dell Inspiron must be identified as out of stock.

![alt text](<Screenshot 2026-12-06 at 4.33.00 PM.png>)

### Test 3 — Stock Availability

```json
{
    "prompt": "Is Dell Inspiron available?"
}
```

**Expected Result:** Dell Inspiron is out of stock.

![alt text](<Screenshot 2026-12-06 at 4.33.19 PM.png>)

### Test 4 — Budget and RAM Recommendation

```json
{
    "prompt": "Recommend an available 16GB laptop within INR 60,000."
}
```

**Expected Result:** ASUS Vivobook at INR 55,000 with 16GB RAM and 5 units in stock.

![alt text](<Screenshot 2026-12-06 at 4.33.43 PM.png>)


### Test 5 — External Market Comparison

```json
{
    "prompt": "Compare ASUS Vivobook with online prices in India. Include source links and explain any differences in specifications."
}
```

**Expected Result:** Comparison between the internal store price of INR 55,000 and external offers retrieved through Tavily, including verified source links and configuration uncertainty.

![alt text](<Screenshot 2026-12-06 at 4.34.50 PM.png>)


### Test 6 — Laptop and Accessories Bundle

```json
{
    "prompt": "Recommend a laptop with at least 16GB RAM, a mouse and a keyboard from your store within a combined budget of INR 60,000."
}
```

**Expected Result:**

| Product | Price (INR) |
|---------|------------:|
| ASUS Vivobook | 55,000 |
| Logitech Mouse | 1,500 |
| Mechanical Keyboard | 3,500 |
| **Total** | **60,000** |
| **Remaining Budget** | **0** |

All selected products must be available in stock.

![alt text](<Screenshot 2026-12-06 at 4.35.18 PM.png>)

## Bonus Feature — Bundle Calculator

The calculate_bundle tool calculates the combined price of selected products and quantities.

It verifies:

- Total product cost.
- Remaining budget.
- Available stock for requested quantities.
- Whether the complete bundle fits within the budget.
- Duplicate product quantities.

All calculations are performed using JavaScript. The tool does not purchase products or modify inventory.

## Grounding and Reliability

- Internal product claims are grounded in the store catalogue.
- External market information is retrieved using Tavily.
- External source URLs are verified against retrieved search results.
- Out-of-stock products should not be recommended as immediately purchasable.
- Budget constraints are inclusive.
- Tool arguments are validated using Zod.
- Actual tool executions are logged in the terminal.
- API credentials are stored in environment variables.
- Upstream failures are handled without exposing internal error details.

## Limitations

- The internal product catalogue is fictional and limited.
- External prices may change or become outdated.
- Exact product comparisons are limited by missing model identifiers and configurations.
- Retrieved source URLs do not guarantee that every generated claim is accurate.
- Automatic tool selection depends on the language model.
- The application depends on Gemini and Tavily API availability.

## Learning Outcomes

- Integrating custom and external tools with one AI agent.
- Implementing deterministic business logic.
- Automatic tool selection and multi-tool orchestration.
- Research grounding and source verification.
- Schema validation using Zod.
- Distinguishing internal data from external information.
- REST API development and testing.

## Conclusion

The AI Shopping Advisor demonstrates how internal business logic, external market research and AI agents can work together to provide relevant product recommendations, budget-aware suggestions and informed price comparisons.
