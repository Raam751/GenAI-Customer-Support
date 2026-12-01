export function buildPrompt(
    targetRole, 
    currentSkills,
    experienceLevel,
    location,
    weeksAvailable = 4
){
    return `
    === STUDENT PROFILE ===

    Target Role: ${JSON.stringify(targetRole)}
    Current Skills: ${JSON.stringify(currentSkills)}
    Experience Level: ${JSON.stringify(experienceLevel)}
    Target Location: ${JSON.stringify(location)}
    Weeks Available: ${weeksAvailable}
    Research Date: ${new Date().toISOString().slice(0, 10)}

    === TASK ===

    Research current job requirements for this target role
    in the specified location.

    Use the search tool to retrieve relevant evidence.

    Compare the findings with the student's existing skills.

    Identify strengths, skill gaps and learning priorities.

    Create a practical ${weeksAvailable}-week learning roadmap
    with weekly topics, practical tasks and achievable goals.

    Recommend suitable portfolio projects.

    Include the source URLs retrieved during research.

    If the current skills array is empty, assume that the
    student is starting from beginner level.

    Clearly disclose any limitations in the available evidence.
    
    `;
}