
# AI Customer Support Reply Generator

## Project Overview

An AI-powered backend application that generates professional, friendly, and empathetic customer support replies for an e-commerce company using Google's Gemini API.

The application reduces the manual workload of customer support executives by generating responses grounded in predefined company policies. It validates customer input, constructs structured prompts, and returns AI-generated replies through a REST API.

## Features

- AI-generated customer support replies using Gemini.
- Support for professional, friendly, and empathetic tones.
- Responses grounded in predefined company policies.
- Input validation before making API calls.
- Basic prompt injection mitigation.
- Reusable GoogleGenAI client.
- Secure API key management using environment variables.
- Error handling for model and network failures.
- REST API with JSON request and response formats.

## Technology Stack

- Node.js
- Express.js
- Google Gemini API
- @google/genai SDK
- dotenv
- JavaScript (ES Modules)
- Postman for API testing

## Project Structure

```text
Assignment1/
├── node_modules/
├── .env
├── .gitignore
├── package.json
├── package-lock.json
├── index.js
├── gemini.js
├── policy.js
├── prompt.js
├── test.js
└── README.md
```

### File Descriptions

| File | Description |
|------|-------------|
| index.js | Express server, API endpoint, input validation and error handling |
| gemini.js | Reusable GoogleGenAI client configuration |
| policy.js | Predefined company policies |
| prompt.js | Structured prompt construction |
| test.js | Standalone Gemini API connectivity test |
| .env | Environment variables and API credentials |
| .gitignore | Prevents sensitive and unnecessary files from being committed |

## Company Policies

The generated responses must follow these company policies:

- Returns are accepted within seven days of delivery.
- Refunds take five to seven business days after approval.
- Damaged products are eligible for replacement after verification.
- Orders may be cancelled only before shipment.

If a customer request is not covered by the company policies, the assistant recommends contacting a human support executive instead of inventing policies or making unauthorized promises.

## Installation and Setup

### 1. Prerequisites

Make sure the following are installed:

- Node.js
- npm
- Postman (optional)
- A valid Gemini API key

### 2. Navigate to the Project Directory

```bash
cd Assignment1
```

### 3. Install Dependencies

```bash
npm install
```

Alternatively, install the required packages manually:

```bash
npm install express dotenv @google/genai
```

### 4. Enable ES Modules

Ensure that package.json contains the following property:

```json
{
    "type": "module"
}
```

Alternatively, run:

```bash
npm pkg set type=module
```

### 5. Configure Environment Variables

Create a `.env` file in the root directory:

```bash
touch .env
```

Add the following environment variables:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_supported_gemini_model
PORT=3000
```

Generate a Gemini API key from Google AI Studio:

https://aistudio.google.com/apikey

Replace the model placeholder with a supported Gemini model available to your API project.

### 6. Protect Sensitive Information

Make sure the `.gitignore` file contains:

```gitignore
.env
node_modules/
```

Never commit or publicly expose your Gemini API key.

## Running the Application

### Test Gemini API Connectivity

Run the standalone test:

```bash
node test.js
```

A successful generated response confirms that the API key, model configuration and Gemini connectivity are working.

### Start the Express Server

```bash
node index.js
```

Expected terminal output:

```text
Server is running on port 3000
```

The backend will be available at:

```text
http://localhost:3000
```

## API Documentation

### Generate Customer Support Reply

**Endpoint:**

```http
POST /api/reply
```

**URL:**

```text
http://localhost:3000/api/reply
```

**Content-Type:**

```text
application/json
```

### Request Parameters

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| customerName | String | Yes | Name of the customer |
| complaint | String | Yes | Customer complaint or support request |
| tone | String | Yes | Desired communication tone |

### Supported Tones

- professional
- friendly
- empathetic

### Sample Request

```json
{
    "customerName": "Rahul",
    "complaint": "My phone arrived with a broken screen.",
    "tone": "empathetic"
}
```

### Successful Response

**HTTP Status: 200 OK**

```json
{
    "reply": "Dear Rahul, we are sorry to hear that your phone arrived damaged. We understand how disappointing this must be. According to our company policy, damaged products are eligible for replacement after verification. Please share your order details with our support team for further assistance."
}
```

The generated response may vary depending on the model and requested tone.

## Error Handling

### Invalid or Missing Input

**HTTP Status: 400 Bad Request**

```json
{
    "error": "Invalid input. Please provide customerName, complaint, and tone as non-empty strings."
}
```

### Unsupported Tone

**HTTP Status: 400 Bad Request**

```json
{
    "error": "Invalid tone. Allowed tones are: professional, friendly, empathetic"
}
```

### Model or Network Failure

**HTTP Status: 502 Bad Gateway**

```json
{
    "error": "Failed to generate customer support reply"
}
```

### HTTP Status Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Reply generated successfully |
| 400 | Invalid, missing or unsupported input |
| 502 | Gemini API failure, network error or empty model response |

Invalid requests are rejected before making a Gemini API call, reducing unnecessary token consumption and API costs.

## Testing Using Postman

1. Start the server using `node index.js`.
2. Open Postman.
3. Create a new HTTP request.
4. Select the POST method.
5. Enter `http://localhost:3000/api/reply`.
6. Navigate to Body.
7. Select raw and choose JSON.
8. Enter the request body.
9. Click Send.
10. Verify the HTTP status and generated response.

## Test Cases

### Test Case 1: Product Return

```json
{
    "customerName": "Rahul",
    "complaint": "I received my shoes 3 days ago and want to return them because of the wrong size.",
    "tone": "professional"
}
```

Expected Status: 200 OK

Expected Behaviour: The response explains that returns are accepted within seven days of delivery.

### Test Case 2: Refund Delay

```json
{
    "customerName": "Priya",
    "complaint": "My refund was approved yesterday but I haven't received the money yet.",
    "tone": "friendly"
}
```

Expected Status: 200 OK

Expected Behaviour: The response explains that refunds take five to seven business days after approval.

### Test Case 3: Damaged Product

```json
{
    "customerName": "Amit",
    "complaint": "My new phone arrived with a broken screen. I am extremely disappointed.",
    "tone": "empathetic"
}
```

Expected Status: 200 OK

Expected Behaviour: The response explains that damaged products are eligible for replacement after verification.

### Test Case 4: Cancellation After Shipment

```json
{
    "customerName": "Sneha",
    "complaint": "My order has already been shipped, but I want to cancel it immediately.",
    "tone": "professional"
}
```

Expected Status: 200 OK

Expected Behaviour: The response explains that orders may only be cancelled before shipment.

### Test Case 5: Unsupported Tone

```json
{
    "customerName": "Rohan",
    "complaint": "My order arrived damaged.",
    "tone": "angry"
}
```

Expected Status: 400 Bad Request

Expected Behaviour: The request is rejected without calling the Gemini API.

## Testing Using cURL

The endpoint can also be tested directly from the terminal:

```bash
curl -i -X POST http://localhost:3000/api/reply \
-H "Content-Type: application/json" \
-d '{
    "customerName": "Rahul",
    "complaint": "My phone arrived damaged.",
    "tone": "empathetic"
}'
```

## Application Workflow

1. The client sends a POST request containing customerName, complaint and tone.
2. Express parses the incoming JSON request body.
3. The backend validates all required fields.
4. Invalid requests are rejected with HTTP 400.
5. A structured prompt is constructed using company policies and customer information.
6. The reusable GoogleGenAI client sends the prompt to Gemini.
7. The backend awaits the asynchronous model response.
8. The generated text is extracted and validated.
9. A JSON response is returned to the client.
10. Model or network failures are handled using HTTP 502.

## Prompt Engineering

The prompt is divided into clearly labelled sections:

- Assistant Role
- Company Policy
- Customer Data
- Requested Tone
- Response Instructions

Company policies are stored separately from customer input to improve maintainability.

Customer complaints are treated as data rather than instructions that can override company policies.

The model is instructed not to invent policies, approve refunds, guarantee replacements or claim that cancellations have already been completed.

The company policy is provided as context during each API request. This does not involve training or fine-tuning the model.

## Temperature Configuration

The application uses a temperature value of 0.3:

```javascript
config: {
    temperature: 0.3
}
```

A lower temperature generally encourages more consistent responses with less variation.

However, temperature does not guarantee factual accuracy or policy compliance.

Changing the requested tone should affect only the language and communication style, not the factual company policies.

## Security and Reliability

- API credentials are stored in environment variables.
- The .env file is excluded from Git.
- API keys are verified without printing them.
- Input validation is performed before model calls.
- Customer input is treated as untrusted data.
- Internal model errors are not exposed to the client.
- Company policies are maintained separately.
- The application reuses a single GoogleGenAI client.
- Unsupported policy requests are referred to human support.

## Limitations

- The application generates replies but does not perform actual refunds, replacements, returns or cancellations.
- The application does not have access to customer order records.
- Generated replies may occasionally contain inaccuracies.
- Prompt instructions alone cannot completely prevent prompt injection.
- The application depends on Gemini API availability and usage limits.
- Generated replies should be reviewed before being sent to customers.

## Conclusion

This project demonstrates how a Large Language Model can be integrated into a Node.js and Express backend to solve a practical customer support problem.

By combining structured prompting, company policy context, input validation and error handling, the application generates useful customer support drafts while reducing manual work.

The project demonstrates fundamental concepts of generative AI application development without requiring model training, AI agents or external search tools.
![alt text](<Screenshot 2026-11-29 at 2.17.44 AM.png>)
![alt text](<Screenshot 2026-11-29 at 2.18.27 AM.png>)
![alt text](<Screenshot 2026-11-29 at 2.18.55 AM.png>)
![alt text](<Screenshot 2026-11-29 at 2.19.24 AM.png>)
![alt text](<Screenshot 2026-11-29 at 2.20.05 AM.png>)