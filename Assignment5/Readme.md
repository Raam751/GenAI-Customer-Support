
# Assignment 05 — AI Smart Expense Assistant

## Overview

An AI-powered expense management assistant built using Node.js, Express.js, LangChain and Google Gemini.

The application answers natural-language questions about spending, calculates category-wise expenses, tracks remaining budgets and provides budgeting suggestions based on actual expense data.

All financial calculations are performed using JavaScript rather than the language model to ensure accurate and deterministic results.

## Features

- Natural-language expense analysis.
- Total and category-wise expense calculations.
- Spending breakdown and highest spending category.
- Remaining budget calculation.
- Proposed purchase affordability analysis.
- Data-grounded budgeting suggestions.
- Automatic multi-tool selection using LangChain.
- Zod schema validation.
- Input validation and error handling.

## Technology Stack

- Node.js
- Express.js
- LangChain
- Google Gemini
- Zod
- dotenv
- Postman

## Project Structure

```text
Assignment5/
├── index.js
├── llm.js
├── data.js
├── calculations.js
├── tools.js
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
npm install express dotenv langchain @langchain/google @langchain/core zod
```

### 2. Configure Environment Variables

Create a `.env` file in the project root.

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_supported_gemini_model
PORT=3004
```

Obtain a Gemini API key from:

https://aistudio.google.com/apikey

Ensure `.env` and `node_modules/` are included in `.gitignore`.

### 3. Run Calculation Tests

```bash
node test.js
```

### 4. Start the Server

```bash
node index.js
```

The server runs at `http://localhost:3004`.

## Expense Data

All expenses belong to one simulated month and are recorded in INR.

| Category | Amount (INR) |
|----------|-------------:|
| Food | 2,200 |
| Travel | 1,800 |
| Shopping | 5,500 |
| Entertainment | 2,200 |
| Utilities | 1,800 |
| **Total Expenditure** | **13,500** |
| **Monthly Budget** | **20,000** |
| **Remaining Budget** | **6,500** |

## Custom Tools

The application registers four independent custom tools with a single LangChain agent.

| Tool | Input | Purpose |
|------|-------|---------|
| get_total_expenses | Empty object | Calculates total expenditure |
| get_category_expenses | category | Calculates category-wise expenditure |
| get_expense_breakdown | Empty object | Returns grouped spending and highest category |
| get_budget_status | Optional proposedAmount | Calculates remaining budget and purchase affordability |

Each tool uses a Zod schema for input validation and JavaScript functions for deterministic calculations.

## API Documentation

### Expense Assistant

**Endpoint:** `POST /expenses/chat`

**URL:** `http://localhost:3004/expenses/chat`

**Content-Type:** `application/json`

### Request Body

```json
{
    "prompt": "Where am I spending the most money and how much budget is left?"
}
```

### Example Response

**HTTP Status: 200 OK**

```json
{
    "response": "Shopping is your highest spending category at INR 5,500. You have spent INR 13,500 of your INR 20,000 monthly budget, leaving INR 6,500."
}
```

### HTTP Status Codes

| Status | Description |
|--------|-------------|
| 200 | Response generated successfully |
| 400 | Invalid or missing prompt |
| 502 | Model or tool execution failure |

Only the final natural-language response is returned to the client. Intermediate agent messages and tool results are not exposed.

## Application Workflow

```mermaid
flowchart TD
    A[User Question] --> B[Express API]
    B --> C[Input Validation]
    C --> D[LangChain Agent]
    D --> E[Gemini Model]
    E --> F[Custom Tool Selection]
    F --> G[JavaScript Calculations]
    G --> E
    E --> H[Final Response]
    H --> I[JSON Output]
```

The agent automatically selects the appropriate tools according to the user's question. JavaScript performs all calculations, while Gemini interprets the results and generates a natural-language response.

## Postman Testing Results

### Test 1 — Total Expenditure

```json
{
    "prompt": "How much have I spent?"
}
```

**Expected Result:** INR 13,500.

![alt text](<Screenshot 2026-12-05 at 3.00.42 PM.png>)

### Test 2 — Category Expenditure

```json
{
    "prompt": "How much did I spend on food?"
}
```

**Expected Result:** INR 2,200.

![alt text](<Screenshot 2026-12-05 at 3.01.12 PM.png>)


### Test 3 — Highest Spending Category

```json
{
    "prompt": "Which category is highest?"
}
```

**Expected Result:** Shopping, with expenditure of INR 5,500.

![alt text](<Screenshot 2026-12-05 at 3.01.36 PM.png>)


### Test 4 — Remaining Budget

```json
{
    "prompt": "How much budget remains?"
}
```

**Expected Result:** INR 6,500.

![alt text](<Screenshot 2026-12-05 at 3.02.07 PM.png>)

### Test 5 — Proposed Purchase

```json
{
    "prompt": "Can I spend another INR 8,000?"
}
```

**Expected Result:** The proposed purchase exceeds the remaining budget by INR 1,500.

![alt text](<Screenshot 2026-12-05 at 3.02.34 PM.png>)


### Test 6 — Expense Reduction Suggestions

```json
{
    "prompt": "How can I reduce expenses?"
}
```

**Expected Result:** Budgeting suggestions grounded in actual spending, particularly reviewing discretionary shopping and entertainment expenses.

![alt text](<Screenshot 2026-12-05 at 3.03.06 PM.png>)


## Security and Reliability

- API credentials are stored securely using environment variables.
- Invalid requests are rejected before invoking the agent.
- Tool arguments are validated using Zod.
- Financial calculations are performed using JavaScript.
- Actual tool executions are logged in the server terminal.
- Unknown expense categories are handled without inventing transactions.
- Model and network failures are handled gracefully.

## Limitations

- The application uses a simulated monthly expense dataset.
- No persistent database is connected.
- Budgeting suggestions are AI-generated recommendations.
- Tool-based calculations improve accuracy, but generated explanations may still contain errors.
- The application depends on Gemini API availability.

## Learning Outcomes

- Creating multiple custom LangChain tools.
- Implementing deterministic business logic.
- Automatic tool selection and multi-tool orchestration.
- Schema validation using Zod.
- Grounding AI responses in application data.
- REST API development and testing.

## Conclusion

The AI Smart Expense Assistant demonstrates how deterministic JavaScript calculations can be combined with AI agents to provide meaningful expense analysis and personalized budgeting suggestions without relying on LLM-generated arithmetic.
