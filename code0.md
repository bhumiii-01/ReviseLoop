# Code0 notes

I used the Code0 VS Code extension, with Copilot as the AI provider, to understand and review ReviseLoop.

## 1. Architecture

**Prompt**
> Explain the architecture of my ReviseLoop MERN application. Describe the responsibilities of the frontend, backend, database models, controllers, routes and middleware. Explain how a question moves through the application when a user adds or revises it.

**Code0's response:** described each layer and traced adding and revising a question, including owner checks and the review schedule.

**Verification:** I checked the code, question routes require login and question queries filter by the user's ID.

![Architecture](img/code0/architecture.png)

## 2. Scheduling review

**Prompt**
> Review the revision scheduling algorithm in ReviseLoop. Explain how user ratings affect the learning box and next revision date. Identify possible edge cases, incorrect calculations or scheduling bugs. Suggest improvements without changing the existing functionality unnecessarily.

**Code0's response:** ran the scheduler tests, which passed, and found that an interview less than an hour away could schedule a review after it. It also suggested an integer check for boxes and more consistent date validation.

**Verification:** I checked scheduler.js, the intervals are 1, 2, 4, 8 and 16 days, and the old cutoff could fall after an interview less than an hour away.

![Scheduling](img/code0/scheduling.png)

## 3. Fixing the interview cutoff

**Prompt**
> Fix the interview-less-than-an-hour-away case you found. The cutoff must never be later than the interview time. Change only interviewCutoff() in scheduler.js and add a test for this case in scheduler.test.js. Keep the other behaviour unchanged.

**Code0's response:** it could not write to the folder, which it did not recognise as a repository, so it changed nothing.

**Outcome:** I applied the change by hand and added a test.

**Verification:** I ran the scheduler tests with the fix and the new test on its copy of the project - all passed.

![Fixing-cutoff review](img/code0/fixing-cutoff.png)

## 4. Question API review

**Prompt**
> Review the Express.js APIs for creating, updating and deleting interview questions. Check input validation, missing fields, invalid MongoDB IDs, error handling and appropriate HTTP status codes. Suggest improvements and explain how to test them.

**Code0's response:** found most handling sound, but claimed a `null` JSON body could return 500.

**Verification:** I sent a null body and received 400, not 500, so Code0's claim was incorrect, No code change done.

![API review](img/code0/express_api.png)

## 5. MongoDB review

**Prompt**
> Review the MongoDB integration in my ReviseLoop backend. Check database connection handling, Mongoose schemas, references between users, questions and revision attempts, and error handling. Identify potential database-related bugs and suggest solutions.

**Code0's response:** raised duplicate signup races returning 500, a non-atomic first-user migration, concurrent reviews and unbounded review history.

**Verification:** I checked the code, signup looks up the email before creating the user, and duplicate-key errors are not yet handled.

![MongoDB review](img/code0/mongoDB_integration.png)

## 6. Test review

**Prompt**
> Review the existing tests in ReviseLoop. Identify missing test cases for revision scheduling, question management and user authentication. Suggest additional tests and improvements to make the code more maintainable. Explain how to execute the tests.

**Code0's response:** listed gaps in authentication, question and scheduling tests, and suggested splitting the API test file. It did not run the tests.

**Verification:** I checked api.test.js, signup is used to set up tests, but invalid signup and wrong-password cases are not tested.

![Test review](img/code0/test_coverage.png)

## Takeaway

AI answers need checking: Code0's null body claim was wrong, and it could not edit this folder.