---
description: Run all pre-PR checks and summarize the results
disable-model-invocation: true
---

Run these checks and report each one as pass or fail, with the first error for any failure:
1. npm run lint
2. npm test
3. npm run build
4. In formulary-service/: ./mvnw test (Java 21)

Don't fix anything. Just report. $ARGUMENTS