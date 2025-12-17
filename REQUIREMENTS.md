## Loose Requirements Doc

1. UI components
- Shad CN UI library
- AI generated landing page to lead user into auth flow.
- AI generated boilerplate for other pages
- Using nodejs runtime for SSR components so we can access sqlite

2. Data
- Sql lite + drizzle (first time using this combo)
- Users & prompts table.

3. Auth: 
- Simple authentication w/ database for interviewer. Single account (admin + admin) 
- Interviewee is a guest and does not need login
- Out of scope: rate limiting, 2 factor, delete account, metadata, multiple rooms, complex error handling.

4. Interviewers Dashboard (core functionality for interviewer)

- Interviewers can create, view, and edit a questionnaire set. Save to database "prompts" table.
- Ability to add additional questionnaire sets.
- Questionnaire set has a title + free-text prompt
- Out of scope: Storing the response audio as data.

5. Interviewees Audio Call (core functionality for interviewee)

- Clean UI for answering interview questions (via microphone)
- Make it clear when i am talking & when the agent is talking
- Use livekit SDK to connect myself & agent to livekit (Use codex to generate this boilerplate). 


6. Setting up agent
- Setup API endpoints as described in spec (for agent to fetch prompt)

I talked with codex quite a bit on this step. Main things to note:
- Refreshing the page caused a crash, codex claims sdk upgrade could fix this
- I added the gpt-4o-realtime-preview as the model because my new key may not have had proper access to the default.
- Need to setup open project + key AND livekit project + key. Add those to ENV vars.



Example prompt:
Take a formal tone. Wait for answers

Q1:
What is your JS experience?

Q2: 
Can you tell me what hoisting is in JavaScript