# ProjectIQ

[Open ProjectIQ](https://projectiq-am-an04.onrender.com/) · [Preview the dashboard](https://github.com/am-an04/My_portfolio/blob/main/public/images/projects/projectiq/projectiq_dashboard.png)

ProjectIQ turns software requirements into a proposed technology stack, development roadmap, architecture and evaluation. The hosted workspace requires sign-in and may take a moment to start.

## Try a project

1. Sign in and create a project such as a campus room-booking system.
2. Describe the users, booking rules, timeline and team size.
3. Run the analysis. Compare the proposed database and API design with the booking rules, then check which milestones depend on authentication.

## How the analysis works

| Stage | Output |
| --- | --- |
| Recommendation | Ranked technology choices based on requirements |
| Planning | Milestones, tasks, dependencies and risks |
| Architecture | Component responsibilities and system structure |
| Evaluation | Scores and areas for improvement |

The React and TypeScript interface presents these outputs together. The Express API validates requests and passes each stage's results to the next. MongoDB stores project records.

## Run the frontend

From the repository root with Node.js and npm installed, run the following commands.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. The frontend dev server alone does not start the API or database. Use the hosted workspace for the integrated flow.

## Check the frontend

Run `npm run lint` for static checks and `npm run build` to type-check and build the production frontend. Use `npm run preview` to inspect that build locally.
