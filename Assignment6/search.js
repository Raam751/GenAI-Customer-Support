import { TavilySearch } from "@langchain/tavily";

if (!process.env.TAVILY_API_KEY?.trim()) {
    throw new Error("Tavily API key is missing");
}

const searchTool = new TavilySearch({
    maxResults: 5,
    topic: "general",
    searchDepth: "basic"
})

export default searchTool;

// Important: Tavily must never be used to determine the availability of products in our fictional store. Only the internal catalogue contains that information.