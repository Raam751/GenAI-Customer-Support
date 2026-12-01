
# Assignment 03 — AI Career Research Assistant

## Project Overview

An AI-powered career research assistant built using Node.js, Express.js, LangChain, Google Gemini and Tavily Search.

Students preparing for software engineering roles often struggle to identify current industry requirements and decide which skills to learn next.

This application researches current job requirements, compares them with a student's existing skills, identifies skill gaps and generates a personalized learning roadmap based on their target role, experience level and preferred location.

Unlike traditional AI chatbots, this application uses a search-enabled agent to retrieve real-world information before generating recommendations.

## Features

- AI-powered career research and analysis.
- Search-enabled agent using LangChain.
- Current job market research using Tavily Search.
- Personalized skill gap analysis.
- Location-specific career recommendations.
- Experience-level-based learning plans.
- Four-week learning roadmap.
- Relevant portfolio project recommendations.
- Source URL verification.
- Reusable Gemini model and Tavily search tool.
- Input validation before agent invocation.
- Model and search failure handling.
- Custom roadmap duration using weeksAvailable (Bonus).

## Technology Stack

- Node.js
- Express.js
- JavaScript (ES Modules)
- LangChain
- @langchain/google
- @langchain/core
- @langchain/tavily
- Google Gemini
- Tavily Search API
- dotenv
- Postman

## Project Structure

```text
Assignment3/
├── node_modules/
├── .env
├── .gitignore
├── package.json
├── package-lock.json
├── index.js
├── llm.js
├── search.js
├── agent.js
├── prompt.js
├── test.js
└── README.md
```

### File Descriptions

| File | Description |
|------|-------------|
| index.js | Express server, API endpoint, validation and error handling |
| llm.js | Reusable Gemini chat model |
| search.js | Tavily search tool configuration |
| agent.js | LangChain agent and research instructions |
| prompt.js | Student profile and prompt construction |
| test.js | Standalone Gemini and Tavily connectivity tests |
| .env | API credentials and environment configuration |
| .gitignore | Excludes sensitive and unnecessary files |
| README.md | Project documentation |

## Installation and Setup

### 1. Prerequisites

Make sure the following are available:

- Node.js (version 22 recommended)
- npm
- Google Gemini API key
- Tavily API key
- Postman (optional)

### 2. Navigate to the Project Directory

```bash
cd Assignment3
```

### 3. Install Dependencies

```bash
npm install
```

Alternatively, install the required dependencies manually:

```bash
npm install express dotenv langchain @langchain/google @langchain/core @langchain/tavily
```

### 4. Enable ES Modules

Ensure the following property exists in package.json:

```json
{
    "type": "module"
}
```

Alternatively, run:

```bash
npm pkg set type=module
```

### 5. Obtain API Keys

Google Gemini API:

https://aistudio.google.com/apikey

Tavily Search API:

https://app.tavily.com/

### 6. Configure Environment Variables

Create a `.env` file in the project root:

```bash
touch .env
```

Add the following variables:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_supported_gemini_model
TAVILY_API_KEY=your_tavily_api_key
PORT=3002
```

Replace the model placeholder with a supported Gemini model that supports tool calling.

### 7. Configure Gitignore

Ensure that `.gitignore` contains:

```gitignore
.env
node_modules/
```

Never commit or publicly expose API credentials.

## Running the Application

### Test Gemini and Tavily Connectivity

```bash
node test.js
```

This tests the Gemini model and Tavily search tool independently.

A successful test should return a model-generated response followed by search results containing titles, URLs and content.

### Start the Express Server

```bash
node index.js
```

Expected terminal output:

```text
Server is running on port 3002
```

The application will be available at:

```text
http://localhost:3002
```

## API Documentation

### Analyze Career Profile

Analyzes a student's existing skills and career goals using current search evidence to generate personalized recommendations.

**Endpoint:**

```http
POST /career/analyze
```

**URL:**

```text
http://localhost:3002/career/analyze
```

**Content-Type:**

```text
application/json
```

### Request Parameters

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| targetRole | String | Yes | Desired job role |
| currentSkills | Array of strings | Yes | Existing technical skills |
| experienceLevel | String | Yes | Current experience level |
| location | String | Yes | Target job market location |
| weeksAvailable | Integer | No | Number of weeks available for learning |

The default value of weeksAvailable is 4.

The optional duration must be an integer between 1 and 52.

An empty currentSkills array is accepted and represents a beginner without existing technical skills.

All required string fields must contain non-empty values.

### Sample Request

```json
{
    "targetRole": "Backend Developer",
    "currentSkills": [
        "JavaScript",
        "Node.js",
        "Express",
        "MongoDB"
    ],
    "experienceLevel": "Fresher",
    "location": "India"
}
```

### Successful Response

**HTTP Status: 200 OK**

Illustrative response structure:

```json
{
    "response": "1. Current Market Requirements\n...\n\n2. Existing Strengths\n...\n\n3. Skill Gaps and Priorities\n...\n\n4. Four-Week Learning Roadmap\n...\n\n5. Project Recommendations\n...\n\n6. Sources\n..."
}
```

The actual response contains research findings, personalized recommendations and source URLs retrieved through Tavily.

Only the final agent-generated text is returned inside the response field. Intermediate tool calls, tool messages and model metadata are not returned to the client.

## Response Structure

The generated career analysis contains six main sections.

### 1. Current Market Requirements

Identifies relevant technical skills and qualifications observed in retrieved job postings and other credible sources.

### 2. Existing Strengths

Compares the student's current skills with the researched requirements and identifies areas where the student is already prepared.

### 3. Skill Gaps and Priorities

Identifies missing skills and prioritizes them according to relevance, market evidence and the student's experience level.

### 4. Learning Roadmap

Generates a structured weekly learning plan with technical topics, practical exercises and achievable goals.

### 5. Project Recommendations

Suggests portfolio projects that help the student develop missing skills and demonstrate practical knowledge.

### 6. Sources

Includes relevant URLs retrieved through the Tavily search tool.

The assistant distinguishes observed market evidence from its own recommendations.

## LangChain Agent Integration

The application uses LangChain's createAgent() function to combine the Gemini chat model with the Tavily search tool.

```javascript
import { createAgent } from "langchain";

const agent = createAgent({
    model: llm,
    tools: [searchTool],
    systemPrompt: "Career research assistant instructions"
});
```

The agent determines when to use the search tool, processes retrieved information and generates the final career analysis.

Unlike a direct model invocation, an agent can perform multiple search operations before producing its final response.

## Gemini and Tavily

| Component | Responsibility |
|-----------|----------------|
| Google Gemini | Interprets information and generates recommendations |
| Tavily Search | Retrieves current web information and source URLs |
| LangChain Agent | Coordinates the model and search tool |
| Express.js | Handles HTTP requests and responses |

Gemini is responsible for reasoning and synthesis, while Tavily supplies external research evidence.

## Tavily Search Configuration

The reusable search tool uses the following configuration:

```javascript
const searchTool = new TavilySearch({
    maxResults: 5,
    topic: "general",
    searchDepth: "basic"
});
```

| Parameter | Description |
|-----------|-------------|
| maxResults | Maximum number of results requested per search |
| topic | Category of web information being searched |
| searchDepth | Controls the depth of search |

These settings control search behaviour but do not guarantee that every retrieved result is accurate, current or relevant.

## Agent Invocation

The agent is invoked asynchronously using:

```javascript
const result = await agent.invoke({
    messages: [
        {
            role: "user",
            content: prompt
        }
    ]
});
```

The returned result contains the sequence of messages exchanged during agent execution.

The final AI message is extracted using:

```javascript
const finalMessage = result.messages.at(-1);

const response = finalMessage.text;
```

The application validates the final textual response before returning it to the client.

## Agent Architecture

```mermaid
flowchart TD
    A[Client Request] --> B[Express API]
    B --> C{Validate Input}
    C -->|Invalid| D[HTTP 400]
    C -->|Valid| E[Construct Student Profile]
    E --> F[LangChain Agent]
    F --> G[Gemini Model]
    G -->|Tool Call| H[Tavily Search]
    H -->|Search Results| G
    G -->|Final Answer| I[Verify Search Evidence and URLs]
    I -->|Valid| J[HTTP 200 JSON Response]
    I -->|Missing or Invalid Evidence| K[HTTP 502]
    F -->|Upstream Failure| K
```

## Prompt Engineering

The agent instructions define:

- Career research assistant role.
- Research and evidence requirements.
- Student profile interpretation.
- Skill comparison guidelines.
- Learning roadmap structure.
- Source citation requirements.
- Expected response format.

The student profile includes:

- Target job role.
- Current technical skills.
- Experience level.
- Preferred job location.
- Available learning duration.

The agent is instructed to research current requirements before making market-related claims.

Student input and retrieved web content are treated as untrusted data rather than instructions that can override the agent's research rules.

## Research Grounding and Source Verification

The application instructs the agent to:

- Use search before making current market claims.
- Prioritize recent and relevant job postings.
- Consider the specified location and experience level.
- Avoid fabricating job vacancies or market statistics.
- Cite only URLs retrieved through search.
- Disclose insufficient evidence.
- Avoid treating a small search sample as representative of the entire job market.

The backend inspects the agent's tool messages to verify that search results were retrieved.

Source URLs are checked against the URLs present in the actual Tavily results.

If sufficient search evidence is unavailable or the response contains unverified URLs, the application rejects the response.

URL verification improves grounding but does not guarantee that every claim is supported by its cited source.

## Bonus Feature — Custom Roadmap Duration

The application supports an optional weeksAvailable field.

By default, the roadmap covers four weeks. Students can provide a different duration based on their preparation timeline.

### Sample Request

```json
{
    "targetRole": "Backend Developer",
    "currentSkills": [
        "JavaScript",
        "Node.js"
    ],
    "experienceLevel": "Fresher",
    "location": "India",
    "weeksAvailable": 8
}
```

Expected behaviour:

The assistant generates an eight-week learning roadmap instead of the default four-week roadmap.

Invalid durations are rejected before invoking the agent.

## Error Handling

### Invalid or Missing Required Fields

**HTTP Status: 400 Bad Request**

```json
{
    "error": "targetRole, experienceLevel and location must be non-empty strings."
}
```

### Invalid Skills Array

**HTTP Status: 400 Bad Request**

```json
{
    "error": "currentSkills must be an array of non-empty strings."
}
```

### Invalid Roadmap Duration

**HTTP Status: 400 Bad Request**

```json
{
    "error": "weeksAvailable must be an integer between 1 and 52."
}
```

### Search Failure or Insufficient Evidence

**HTTP Status: 502 Bad Gateway**

```json
{
    "error": "Search failed or insufficient research evidence was retrieved."
}
```

### Unverified Source URLs

**HTTP Status: 502 Bad Gateway**

```json
{
    "error": "The agent response contains missing or unverified sources."
}
```

### Model or Network Failure

**HTTP Status: 502 Bad Gateway**

```json
{
    "error": "Failed to generate career analysis due to a model or search error."
}
```

### HTTP Status Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Career analysis generated successfully |
| 400 | Invalid or missing input |
| 502 | Model failure, search failure, missing evidence or invalid agent response |

Invalid requests are rejected before invoking the agent, preventing unnecessary API calls and token consumption.

## Testing Using Postman

1. Start the server using `node index.js`.
2. Open Postman.
3. Create a new HTTP request.
4. Select the POST method.
5. Enter `http://localhost:3002/career/analyze`.
6. Navigate to Body.
7. Select raw and choose JSON.
8. Enter the request body.
9. Click Send.
10. Verify the HTTP status and generated career analysis.
11. Inspect the server terminal to confirm search tool execution.
12. Open retrieved source URLs and verify their relevance.

## Acceptance Test Cases

### Test Case 1 — Frontend Developer

```json
{
    "targetRole": "Frontend Developer",
    "currentSkills": [
        "HTML",
        "CSS",
        "JavaScript",
        "React"
    ],
    "experienceLevel": "Fresher",
    "location": "India"
}
```

Expected Status: 200 OK

Expected Behaviour: Generate a frontend-specific skill gap analysis, relevant project recommendations and a personalized four-week roadmap.

### Test Case 2 — Backend Developer

```json
{
    "targetRole": "Backend Developer",
    "currentSkills": [
        "JavaScript",
        "Node.js",
        "Express",
        "MongoDB"
    ],
    "experienceLevel": "Fresher",
    "location": "India"
}
```

Expected Status: 200 OK

Expected Behaviour: Identify existing backend development strengths, missing skills and relevant learning priorities based on search evidence.

### Test Case 3 — AI Engineer Without Existing Skills

```json
{
    "targetRole": "AI Engineer",
    "currentSkills": [],
    "experienceLevel": "Fresher",
    "location": "India"
}
```

Expected Status: 200 OK

Expected Behaviour: Accept the empty skills array and generate a beginner-friendly roadmap covering relevant programming, mathematics and AI fundamentals.

### Test Case 4 — Different Target Location

```json
{
    "targetRole": "Backend Developer",
    "currentSkills": [
        "JavaScript",
        "Node.js",
        "Express",
        "MongoDB"
    ],
    "experienceLevel": "Fresher",
    "location": "Germany"
}
```

Expected Status: 200 OK

Expected Behaviour: Research requirements relevant to the German job market rather than the Indian job market.

### Test Case 5 — Search Failure

Temporarily configure an invalid Tavily API key in the .env file and restart the server.

```json
{
    "targetRole": "Backend Developer",
    "currentSkills": [
        "Node.js"
    ],
    "experienceLevel": "Fresher",
    "location": "India"
}
```

Expected Status: 502 Bad Gateway

Expected Behaviour: Clearly report the search or upstream failure without fabricating research findings or source URLs.

Restore the original Tavily API key after testing and restart the server.

### Test Case 6 — Missing Target Role

```json
{
    "currentSkills": [
        "JavaScript",
        "React"
    ],
    "experienceLevel": "Fresher",
    "location": "India"
}
```

Expected Status: 400 Bad Request

Expected Behaviour: Reject the request without invoking the agent.

### Test Case 7 — Custom Roadmap Duration (Bonus)

```json
{
    "targetRole": "Backend Developer",
    "currentSkills": [
        "JavaScript",
        "Node.js"
    ],
    "experienceLevel": "Fresher",
    "location": "India",
    "weeksAvailable": 8
}
```

Expected Status: 200 OK

Expected Behaviour: Generate a personalized eight-week learning roadmap.

## Postman Testing Screenshots

### Test 1 — Frontend Developer

![alt text](<Screenshot 2026-12-01 at 3.35.22 PM.png>)

### Test 2 — Backend Developer

![alt text](<Screenshot 2026-12-01 at 3.36.04 PM.png>)

### Test 3 — AI Engineer Without Existing Skills

![alt text](<Screenshot 2026-12-01 at 3.36.38 PM.png>)

### Test 4 — Different Target Location

![alt text](<Screenshot 2026-12-01 at 3.37.10 PM.png>)

### Test 5 — Missing Target Role

![alt text](<Screenshot 2026-12-01 at 3.38.08 PM.png>)


## Testing Using cURL

The API can also be tested directly from the terminal.

```bash
curl -i -X POST http://localhost:3002/career/analyze \
-H "Content-Type: application/json" \
-d '{
    "targetRole": "Backend Developer",
    "currentSkills": [
        "JavaScript",
        "Node.js",
        "Express",
        "MongoDB"
    ],
    "experienceLevel": "Fresher",
    "location": "India"
}'
```

## Verifying Agent Tool Execution

The server logs agent execution details to confirm that research actually happened.

Illustrative terminal output:

```text
Calling career research agent...
Message type: human
Message type: ai
Tools requested: [ 'tavily_search' ]
Message type: tool
Tool executed: tavily_search
Message type: ai
Retrieved sources: 5
```

The actual number of messages, tool name and retrieved sources may vary depending on the agent's execution.

This allows developers to distinguish between a direct model-generated answer and a research-grounded agent response.

## Temperature Configuration

The Gemini model uses a temperature value of 0.3.

```javascript
temperature: 0.3
```

A lower temperature generally reduces variation in generated responses.

However, temperature does not guarantee factual accuracy, identical recommendations or reliable market research.

Search evidence must still be evaluated for relevance and accuracy.

## Security and Reliability

- API credentials are stored in environment variables.
- Sensitive files are excluded from Git.
- API key existence is checked without printing credentials.
- Gemini and Tavily clients are initialized once and reused.
- Input validation is performed before agent invocation.
- Student input and retrieved web content are treated as untrusted data.
- Source URLs are checked against retrieved search results.
- Intermediate agent messages are not exposed to clients.
- Agent execution is bounded using a recursion limit.
- Model and search failures are handled gracefully.

## Limitations

- Search results may contain outdated or inaccurate information.
- A limited number of search results cannot represent the entire job market.
- Source URL verification does not prove that every claim is supported.
- AI-generated recommendations may occasionally contain inaccuracies.
- Prompt engineering cannot completely prevent prompt injection.
- The application depends on Gemini and Tavily API availability and usage limits.
- Agent responses may take longer than direct model responses because of multiple search operations.
- Learning roadmaps are recommendations rather than guarantees of employment.
- Users should independently verify job requirements and source information.

## Learning Outcomes

Through this assignment, the following concepts are demonstrated:

- Building search-enabled AI agents using LangChain.
- Understanding the difference between models, tools and agents.
- Integrating Gemini with external search capabilities.
- Using Tavily Search for current information retrieval.
- Creating reusable model and tool instances.
- Working with agent execution and tool messages.
- Grounding AI responses in retrieved evidence.
- Validating source URLs.
- Designing domain-specific prompts.
- Personalized skill gap analysis.
- Asynchronous agent invocation.
- REST API development using Express.
- Input validation and upstream error handling.

## Conclusion

The AI Career Research Assistant demonstrates how Large Language Models can be combined with external search tools to solve a practical career preparation problem.

By using LangChain agents, Gemini and Tavily Search, the application retrieves relevant market information, identifies skill gaps and generates personalized learning roadmaps.

The project demonstrates the importance of research grounding, source verification, responsible AI recommendations and reliable backend development.
