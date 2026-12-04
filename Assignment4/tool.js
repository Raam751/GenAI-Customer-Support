
import { uniInfo } from "./data.js";

import { tool } from "langchain/tools";

import { z } from "zod";

export function getUniversityInformation(topic) {
    
    const normalizedTopic = topic.trim().toLowerCase();

    const result = uniInfo.find(
        item => item.topic === normalizedTopic
    );

    if(!result){
        return `No information available for the topic: ${topic}`;
    }

    return result.information;

}

// above is how you retrieve info without using langchain. Below is how you can do it with langchain


export const universityTool = tool(
    async ({topic}) => {
        
        console.log("University tool executed");
        console.log("Requested topic:", topic);

        const result = getUniversityInformation(topic);

        console.log("Lookup result:", result);

        return result;
    }, // the js variable name is universityTool, but the name 
    // exposed to gemini is get_university_information
    {
        name: "get_university_information",

        description: `
        Retrieves official information from the internal
        university dataset.

        Available topics are attendance, examination, fees,
        library, assignments and scholarship.

        Use the closest matching topic for natural-language
        university questions.

        For questions involving multiple topics, call this
        tool separately for each topic.

        If a topic is unavailable, the tool returns a
        not-found message.`,

        schema: z.object({ // Zod is a JavaScript and TypeScript schema-validation library.
            topic: z.string().describe( // requires the topic to be string and not empty
                "The university topic to retrieve information for."
            )
        })

    }
)