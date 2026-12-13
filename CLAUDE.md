## Project facts
- Java service: formulary-service/, needs Java 21 (JAVA_HOME=$(/usr/libexec/java_home -v 21))
- Restart the Java service after changing it; it doesn't hot-reload
- Data lives in data/drugs.ts (not app/data)

## Working rules
- Follow existing patterns in lib/ and app/drugs/
- Validate all external data with zod
- Explain your plan and wait for my OK before editing
- Style with Tailwind, matching existing components in app/drugs/. Don't add new UI libraries.
- If a component's name no longer fits, suggest a rename in your plan. Don't rename without my OK.


Go in order, and name each piece of your app that's involved (files, components, the Java service). Write it as a numbered list or a paragraph, whichever feels natural. Don't worry about being perfect; if you get stuck or skip a step, I'll climb the hint ladder one rung at a time.

localhost:3000/drugs/humira

first the layout loads then suspense starts in the drugs page
as user types the updated value of the text changes the url and the page has to rerender looking for that text in the params string
the [drug] humira is pulled out of the params and passed to a server action 
and type is checked
then request is sent to java service where type is checked
java service at endpoint /formulary-service for the specific drug 
data is sent back, type checked again via zod and passed down to page/ui components