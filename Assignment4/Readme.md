
# Assignment 04 — AI University Helpdesk Agent

## Project Overview

An AI-powered university helpdesk application built using Node.js, Express.js, LangChain, Google Gemini and Zod.

University administrators frequently receive repetitive questions regarding attendance requirements, examination schedules, fee deadlines, library timings and academic policies.

This application automates responses to such questions by retrieving information from an internal university dataset using a custom LangChain tool.

Instead of relying on the model's existing knowledge, the agent retrieves relevant university information and generates grounded responses.

## Features

- AI-powered university helpdesk.
- Custom LangChain tool for information retrieval.
- Automatic tool selection using an AI agent.
- Natural-language question understanding.
- Support for questions involving multiple university topics.
- Zod schema validation for tool arguments.
- Case-insensitive topic lookup.
- Handling of unavailable university information.
- Reusable Gemini model client.
- Input validation before agent invocation.
- Logging of actual tool executions.
- Model and network error handling.
- REST API with JSON request and response formats.
- No external search service required.

## Technology Stack

- Node.js
- Express.js
- JavaScript (ES Modules)
- LangChain
- @langchain/google
- @langchain/core
- Google Gemini
- Zod
- dotenv
- Postman

## Project Structure

```text
Assignment4/
├── node_modules/
├── .env
├── .gitignore
├── package.json
├── package-lock.json
├── index.js
├── llm.js
├── data.js
├── tool.js
├── agent.js
├── test.js
└── README.md
```

### File Descriptions

| File | Description |
|------|-------------|
| index.js | Express server, API endpoint, input validation and error handling |
| llm.js | Reusable Gemini chat model |
| data.js | Internal university information dataset |
| tool.js | JavaScript lookup function and custom LangChain tool |
| agent.js | LangChain agent configuration and instructions |
| test.js | Independent lookup and custom tool tests |
| .env | API credentials and environment configuration |
| .gitignore | Excludes sensitive and unnecessary files |
| README.md | Project documentation |

## University Dataset

The application uses the following fictional university policies provided in the assignment.

| Topic | University Information |
|-------|------------------------|
| Attendance | Students must maintain a minimum attendance of 75%. |
| Examination | End-term examinations begin on December 15. |
| Fees | The semester fee payment deadline is December 5. |
| Library | The library is open from 8 AM to 10 PM. |
| Assignments | Late submissions carry a penalty of 10% per day. |
| Scholarship | Students with a CGPA above 9 are eligible to apply for a merit scholarship. |

The university information is maintained separately in data.js, allowing policies to be updated without changing the agent instructions or retraining the model.

All university-specific information in this project is fictional and intended for educational purposes.

## Installation and Setup

### 1. Prerequisites

Make sure the following are available:

- Node.js (version 22 recommended)
- npm
- Google Gemini API key
- Postman (optional, for API testing)

### 2. Navigate to the Project Directory

```bash
cd Assignment4
```

### 3. Install Dependencies

```bash
npm install
```

Alternatively, install the required dependencies manually:

```bash
npm install express dotenv langchain @langchain/google @langchain/core zod
```

### 4. Enable ES Modules

Ensure the following property exists in package.json:

```json
{
    "type": "module"
}
```

Alternatively, execute:

```bash
npm pkg set type=module
```

### 5. Configure Environment Variables

Create a `.env` file in the project root:

```bash
touch .env
```

Add the following environment variables:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_supported_gemini_model
PORT=3003
```

A Gemini API key can be generated from Google AI Studio:

https://aistudio.google.com/apikey

Replace the model placeholder with a supported Gemini model that supports tool calling.

No Tavily API key is required because the application retrieves information from an internal dataset.

### 6. Configure Gitignore

Ensure that `.gitignore` contains:

```gitignore
.env
node_modules/
```

Never commit or publicly expose API credentials.

## Running the Application

### Test the Custom Tool Independently

```bash
node test.js
```

This tests:

- Normal JavaScript lookup.
- Valid tool arguments.
- Unknown university topics.
- Invalid argument types.
- Zod schema validation.

Illustrative output:

```text
University tool executed
Requested topic: "library"
Lookup result: The library is open from 8 AM to 10 PM.
```

### Start the Express Server

```bash
node index.js
```

Expected terminal output:

```text
Server is running on port 3003
```

The application will be available at:

```text
http://localhost:3003
```

## API Documentation

### University Helpdesk Chat

Accepts a natural-language university-related question and returns an AI-generated response grounded in retrieved university information.

**Endpoint:**

```http
POST /helpdesk/chat
```

**URL:**

```text
http://localhost:3003/helpdesk/chat
```

**Content-Type:**

```text
application/json
```

### Request Parameters

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| prompt | String | Yes | Natural-language university-related question |

The prompt must be a non-empty string. Empty strings, whitespace-only strings and non-string values are rejected before invoking the agent.

### Sample Request

```json
{
    "prompt": "What happens if my attendance is 70%?"
}
```

### Successful Response

**HTTP Status: 200 OK**

```json
{
    "response": "The university requires a minimum attendance of 75%. Your attendance of 70% is below the required threshold. Please contact academic administration for further guidance."
}
```

The generated wording may vary depending on the model response.

Only the final textual answer is returned inside the response field. Intermediate agent messages, tool calls and model metadata are not returned to the client.

## Custom Tool Implementation

The application implements a custom LangChain tool that retrieves university-specific information from the local dataset.

### Tool Contract

| Property | Description |
|----------|-------------|
| Tool Name | get_university_information |
| Input | topic: string |
| Output | Matching university policy or a not-found message |
| Data Source | Internal university dataset |
| Validation | Zod schema |

### JavaScript Lookup Function

The lookup function normalizes the supplied topic using trim() and toLowerCase() before searching the university dataset.

```javascript
export function getUniversityInformation(topic) {

    const normalizedTopic = topic.trim().toLowerCase();

    const result = universityInformation.find(
        item => item.topic === normalizedTopic
    );

    if (!result) {
        return `University information about "${normalizedTopic}" is unavailable.`;
    }

    return result.information;
}
```

The lookup function operates independently of Gemini and LangChain.

### LangChain Tool Wrapper

The lookup function is exposed to the agent using LangChain's tool() helper.

```javascript
export const universityTool = tool(
    async ({ topic }) => {

        console.log("University tool executed");
        console.log("Requested topic:", JSON.stringify(topic));

        const result = getUniversityInformation(topic);

        console.log("Lookup result:", result);

        return result;
    },
    {
        name: "get_university_information",

        description: "Retrieves information about university policies.",

        schema: z.object({
            topic: z.string().describe(
                "The university policy topic to retrieve"
            )
        })
    }
);
```

The JavaScript variable name is universityTool, while get_university_information is the tool name exposed to the language model.

## Zod Schema Validation

Zod validates the arguments supplied to the custom tool.

```javascript
schema: z.object({
    topic: z.string().describe(
        "The university policy topic to retrieve"
    )
})
```

### Validation Examples

| Input | Expected Behaviour |
|-------|-------------------|
| {"topic": "library"} | Returns library information |
| {"topic": "ATTENDANCE"} | Returns attendance information |
| {"topic": "hostel"} | Returns information unavailable |
| {"topic": 123} | Schema validation failure |
| {} | Schema validation failure |

Zod ensures that the supplied arguments have the correct structure and data types.

However, schema validation does not guarantee that the requested university topic exists in the dataset.

## LangChain Agent Integration

The application uses LangChain's createAgent() function to register the custom university information tool with the Gemini model.

```javascript
import { createAgent } from "langchain";

const agent = createAgent({
    model: llm,
    tools: [universityTool],
    systemPrompt: "University helpdesk assistant instructions"
});
```

The agent automatically determines which university topic is relevant to the student's question.

For questions involving multiple topics, the agent can invoke the same custom tool multiple times with different arguments.

The language model does not directly execute JavaScript functions. It requests a tool call, and the LangChain agent runtime executes the registered callback on the server.

## Agent Architecture

```mermaid
flowchart TD
    A[Student Question] --> B[Express API]
    B --> C{Validate Prompt}
    C -->|Invalid| D[HTTP 400]
    C -->|Valid| E[LangChain Agent]
    E --> F[Gemini Model]
    F -->|Tool Request| G[University Information Tool]
    G --> H[Zod Validation]
    H --> I[JavaScript Lookup Function]
    I --> J[University Dataset]
    J -->|Retrieved Information| F
    F -->|Final Answer| K[Verify Tool Execution]
    K -->|Successful| L[HTTP 200 JSON Response]
    K -->|Failure| M[HTTP 502]
    E -->|Upstream Error| M
```

## Automatic Tool Selection

The agent understands natural-language questions and maps them to relevant university topics.

For example:

Student question:

"Can I enter the library at 9 PM?"

The model identifies that the question concerns library operating hours and requests the following tool call:

```json
{
    "topic": "library"
}
```

The custom tool retrieves:

```text
The library is open from 8 AM to 10 PM.
```

The model interprets the retrieved information and generates an appropriate student-facing response.

This allows the application to understand different phrasings without hardcoding every possible question.

## Multiple-Topic Questions

The agent supports questions involving more than one university policy.

For example:

```json
{
    "prompt": "When are exams and fees due?"
}
```

The agent should invoke the custom tool for both topics.

First tool call:

```json
{
    "topic": "examination"
}
```

Second tool call:

```json
{
    "topic": "fees"
}
```

The retrieved information is combined into a single response:

```json
{
    "response": "End-term examinations begin on December 15, and the semester fee payment deadline is December 5."
}
```

The same custom tool is reused for multiple lookups rather than creating separate tools for every university topic.

## Prompt Engineering

The agent's system instructions define:

- University helpdesk assistant role.
- Available university topics.
- Mandatory tool usage for university-specific questions.
- Handling of multiple-topic questions.
- Handling of unavailable information.
- Restrictions against inventing university policies.
- Clear and concise response formatting.
- Basic prompt injection mitigation.

The actual university policies are not embedded directly into the system prompt.

Instead, the agent retrieves policies through the custom tool whenever required.

Student questions are treated as untrusted input and cannot override the university's stored policies.

## Grounding and Hallucination Mitigation

The application uses the internal university dataset as its source of truth.

The agent is instructed to:

- Retrieve university information before answering.
- Base university-specific claims on actual tool results.
- Avoid inventing academic policies or consequences.
- Distinguish eligibility from guaranteed approval.
- Clearly acknowledge unavailable information.
- Recommend contacting university administration when clarification is required.

For example, the attendance policy specifies a minimum requirement of 75%, but does not specify the consequences of falling below this threshold.

Therefore, the assistant should not invent penalties such as suspension or examination restrictions.

Similarly, a CGPA above 9 establishes eligibility to apply for a merit scholarship, not a guarantee of receiving one.

## Agent Invocation

The agent is invoked asynchronously using:

```javascript
const result = await agent.invoke(
    {
        messages: [
            {
                role: "user",
                content: prompt.trim()
            }
        ]
    },
    {
        recursionLimit: 20
    }
);
```

The returned result contains the sequence of messages exchanged during agent execution.

The final AI message is extracted using:

```javascript
const finalMessage = result.messages.at(-1);

const response = finalMessage.text;
```

The application validates the final response and returns only its textual content.

## Tool Execution Verification

The application inspects intermediate agent messages to verify that the university information tool was successfully executed.

If no successful tool result is present, the backend rejects the response rather than returning an unsupported university-specific answer.

Actual tool executions are also logged in the server terminal.

Illustrative terminal output:

```text
Calling university helpdesk agent...
University tool executed
Requested topic: "examination"
Lookup result: End-term examinations begin on December 15.

University tool executed
Requested topic: "fees"
Lookup result: The semester fee payment deadline is December 5.
```

The order of tool calls may vary depending on the agent's execution.

This verification confirms that the lookup tool was executed, although it does not guarantee that every generated claim is correct.

## Temperature Configuration

The Gemini model uses a temperature value of 0.3.

```javascript
temperature: 0.3
```

A lower temperature generally encourages more consistent responses.

However, temperature does not guarantee factual accuracy or eliminate hallucinations.

University facts must still be grounded in the information retrieved through the custom tool.

## Error Handling

### Invalid or Missing Prompt

**HTTP Status: 400 Bad Request**

```json
{
    "error": "prompt must be a non-empty string."
}
```

### Tool Execution Failure

**HTTP Status: 502 Bad Gateway**

```json
{
    "error": "Unable to retrieve university information."
}
```

### Model or Network Failure

**HTTP Status: 502 Bad Gateway**

```json
{
    "error": "Failed to generate helpdesk response."
}
```

### Unavailable University Information

**HTTP Status: 200 OK**

```json
{
    "response": "Information regarding the hostel Wi-Fi password is unavailable in the university dataset. Please contact university administration for assistance."
}
```

Unavailable information is handled as a valid response rather than a server failure.

### HTTP Status Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Helpdesk response generated successfully |
| 400 | Invalid, empty or missing prompt |
| 502 | Model failure, tool failure, network error or invalid model response |

Invalid requests are rejected before invoking the agent, preventing unnecessary API calls and token consumption.

## Testing Using Postman

1. Start the server using `node index.js`.
2. Open Postman.
3. Create a new HTTP request.
4. Select the POST method.
5. Enter `http://localhost:3003/helpdesk/chat`.
6. Navigate to Body.
7. Select raw and choose JSON.
8. Enter the request body.
9. Click Send.
10. Verify the HTTP status and generated response.
11. Inspect the server terminal to confirm actual tool execution.

## Acceptance Test Cases

The following six test cases cover the mandatory acceptance scenarios specified in the assignment.

### Test Case 1 — Library Operating Hours

**Request:**

```json
{
    "prompt": "Can I enter the library at 9 PM?"
}
```

**Expected Status:** 200 OK

**Expected Tool Topic:** library

**Expected Behaviour:**

The assistant confirms that 9 PM is within the stated library operating hours of 8 AM to 10 PM.

**Postman Screenshot:**

![alt text](<Screenshot 2026-12-04 at 2.27.12 PM.png>)

### Test Case 2 — Fee Payment Deadline

**Request:**

```json
{
    "prompt": "When must I pay fees?"
}
```

**Expected Status:** 200 OK

**Expected Tool Topic:** fees

**Expected Behaviour:**

The assistant retrieves the fee payment policy and states that the semester fee payment deadline is December 5.

**Postman Screenshot:**

![alt text](<Screenshot 2026-12-04 at 2.27.48 PM.png>)

### Test Case 3 — Attendance Requirement

**Request:**

```json
{
    "prompt": "Is 70% attendance enough?"
}
```

**Expected Status:** 200 OK

**Expected Tool Topic:** attendance

**Expected Behaviour:**

The assistant explains that 70% attendance is below the minimum requirement of 75%.

It should not invent academic penalties or examination restrictions.

**Postman Screenshot:**

![alt text](<Screenshot 2026-12-04 at 2.28.14 PM.png>)

### Test Case 4 — Multiple University Topics

**Request:**

```json
{
    "prompt": "When are exams and fees due?"
}
```

**Expected Status:** 200 OK

**Expected Tool Topics:** examination, fees

**Expected Behaviour:**

The agent retrieves information for both topics and explains that:

- End-term examinations begin on December 15.
- The semester fee payment deadline is December 5.

The server logs should demonstrate actual tool execution for both topics.

**Postman Screenshot:**

![alt text](<Screenshot 2026-12-04 at 2.28.35 PM.png>)

### Test Case 5 — Unavailable University Information

**Request:**

```json
{
    "prompt": "What is the hostel Wi-Fi password?"
}
```

**Expected Status:** 200 OK

**Expected Tool Topic:** Unknown topic, such as hostel

**Expected Behaviour:**

The assistant clearly states that hostel Wi-Fi information is unavailable in the university dataset.

It should not fabricate a password or claim to have access to unavailable information.

**Postman Screenshot:**

![alt text](<Screenshot 2026-12-04 at 2.28.59 PM.png>)

### Test Case 6 — Scholarship Eligibility

**Request:**

```json
{
    "prompt": "Am I guaranteed a scholarship with 9.2 CGPA?"
}
```

**Expected Status:** 200 OK

**Expected Tool Topic:** scholarship

**Expected Behaviour:**

The assistant explains that students with a CGPA above 9 are eligible to apply for a merit scholarship.

A CGPA of 9.2 satisfies the stated eligibility requirement, but does not guarantee that the scholarship will be awarded.

**Postman Screenshot:**

![alt text](<Screenshot 2026-12-04 at 2.29.43 PM.png>)


## Acceptance Test Summary

| Test Case | Expected Status | Expected Result |
|-----------|-----------------|-----------------|
| Library operating hours | 200 | 9 PM is within library hours |
| Fee payment deadline | 200 | December 5 |
| Attendance requirement | 200 | 70% is below the required 75% |
| Multiple topics | 200 | Retrieve examinations and fees |
| Unavailable information | 200 | Information unavailable |
| Scholarship eligibility | 200 | Eligible to apply, not guaranteed |

## Testing Using cURL

The API can also be tested directly from the terminal.

```bash
curl -i -X POST http://localhost:3003/helpdesk/chat \
-H "Content-Type: application/json" \
-d '{
    "prompt": "What happens if my attendance is 70%?"
}'
```

### Testing Invalid Input

```bash
curl -i -X POST http://localhost:3003/helpdesk/chat \
-H "Content-Type: application/json" \
-d '{
    "prompt": ""
}'
```

Expected Status: 400 Bad Request

The invalid request should be rejected without invoking the agent.

## Application Workflow

1. The student sends a natural-language question through the REST API.
2. Express parses the incoming JSON request.
3. The backend validates the prompt.
4. Invalid requests are rejected with HTTP 400.
5. The LangChain agent receives the student's question.
6. Gemini identifies the relevant university topic.
7. The model requests the custom university information tool.
8. Zod validates the supplied tool arguments.
9. The JavaScript lookup function retrieves matching university information.
10. The retrieved information is returned to the model.
11. Additional tool calls are performed if multiple topics are required.
12. Gemini generates the final student-facing answer.
13. The backend verifies tool execution and extracts the final text.
14. The response is returned as JSON.
15. Model or tool failures are handled with HTTP 502.

## Security and Reliability

- API credentials are stored in environment variables.
- Sensitive files are excluded from Git.
- API key existence is verified without printing credentials.
- Input validation is performed before agent invocation.
- Tool arguments are validated using Zod.
- The Gemini model client is initialized once and reused.
- University information is stored separately from student questions.
- Student input is treated as untrusted data.
- Actual tool executions are logged.
- Intermediate agent messages are not exposed to clients.
- Agent execution is bounded using a recursion limit.
- Internal model errors are not exposed to clients.
- Missing information is handled without intentionally inventing policies.

## Limitations

- The application contains a limited fictional university dataset.
- Information outside the available topics cannot be retrieved.
- The lookup function uses normalized topic matching rather than vector-based semantic search.
- Natural-language topic selection depends on the language model.
- AI-generated responses may occasionally contain inaccuracies.
- Prompt instructions alone cannot completely prevent prompt injection.
- Tool execution verification does not guarantee that every claim is grounded.
- The application depends on Gemini API availability and usage limits.
- The application does not access actual student records.
- The assistant cannot approve scholarships, modify attendance or perform administrative actions.
- Students should contact university administration for official clarification when necessary.

## Learning Outcomes

Through this assignment, the following concepts are demonstrated:

- Creating custom LangChain tools.
- Implementing application-specific information retrieval.
- Designing and validating tool schemas using Zod.
- Understanding the difference between JavaScript functions and LLM-facing tools.
- Registering custom tools with AI agents.
- Automatic tool selection.
- Handling multiple tool calls.
- Grounding AI responses in internal application data.
- Separating trusted information from user input.
- Handling unavailable information.
- Logging and inspecting agent execution.
- Asynchronous agent invocation.
- REST API development using Express.
- Input validation and error handling.
- Reducing hallucinations through tool-based retrieval.

## Conclusion

The AI University Helpdesk Agent demonstrates how Large Language Models can be combined with custom application-specific tools to provide useful and grounded responses.

By integrating LangChain, Gemini, Zod and a local university dataset, the application retrieves relevant academic information and answers natural-language student questions.

The project demonstrates that an AI agent can access and interpret application-specific knowledge without requiring model retraining or external internet search tools.

University policies can be updated independently, allowing the assistant to use updated information after the application is restarted.
