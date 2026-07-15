# Oct8 — Product Requirements Document

## 1. Product overview

**Product name:** Oct8
**Pronunciation:** Octate
**Tagline:** Design. Defend. Scale.

Oct8 is a collaborative system-design platform where engineers can practice, create, share, review, fork, and compete on system designs.

The platform combines an interactive architecture playground, structured requirements, database-schema design, deterministic architecture checks, AI evaluation, interview-style defense, community learning, rankings, and timed team competitions.

Oct8’s core promise is:

> A system design should not only look correct. Its creator should be able to explain, defend, and improve it under realistic failure scenarios.

## 2. Product goals

- Make system design interactive, collaborative, and reviewable.
- Let users create, attempt, fork, and discuss system-design questions.
- Evaluate designs through deterministic checks, LLM assessment, and admin review.
- Reward understanding and reasoning, not social popularity or copied diagrams.
- Give users an architecture workspace where requirements, components, contracts, and schemas stay connected.
- Support timed team competitions with private team collaboration.

## 3. Core user roles

### Learner

A learner can:

- Attempt official system-design challenges.
- Create private or invite-only projects.
- Build and submit designs.
- Receive deterministic findings, AI feedback, and interview questions.
- View public questions and public designs.
- Comment on and fork public designs.

### Verified Designer

A verified designer is a user who has passed the publication eligibility gate.

A verified designer can:

- Create and submit public questions.
- Publish public designs.
- Receive admin review for early public-question publishing.
- Participate in rankings and competitions.

### Admin

An admin can:

- Create official questions and challenges.
- Define challenge requirements and rubrics.
- Review designs and assign admin scores.
- Approve public questions.
- Moderate community content.
- Create and manage timed competitions.
- Review competition submissions.
- Monitor competition voice rooms where permitted.

### Judge

A judge can:

- Review competition submissions.
- Score designs through the admin evaluation layer.
- Access permitted competition monitoring tools.
- Selectively subscribe to team voice rooms.

## 4. Community platform

Oct8 includes a community system around system-design practice.

Users can:

- Create questions.
- Create system designs.
- Share designs publicly.
- Browse public questions.
- Attempt questions independently.
- View other users’ published designs.
- Comment on designs, components, and architecture decisions.
- Fork a public design into their own editable project.
- Create a new design from a fork.
- Participate in forums and discussions.
- View leaderboards and rank progression.

Upvotes are permitted for discovery and social proof only.

Upvotes influence:

- Discovery
- Trending order
- Sort order
- Visibility
- Social proof

Upvotes must never influence:

- Evaluation score
- Rank
- Rank eligibility
- Competition score
- Publishing eligibility

## 5. Ranking and progression

The Oct8 ranking system should feel competitive and Indian-styled.

### Rank names

1. Aarambh
2. Jigyasu
3. Sutradhar
4. Nirmaata
5. Shilpkar
6. Vishwakarma

Example display:

```text
Shilpkar · 1842
Vishwakarma #12
```

### Official challenge access

Oct8 contains a set of fixed, official system-design questions that users must solve.

The first seeded official challenge is:

```text
Design a food-delivery system
```

It must have a hand-tuned brief, real constraints, and a real rubric rather than relying on a generic evaluation engine.

### Publication eligibility

The early-stage public-question publishing gate remains:

- Minimum official challenge average: 7.5/10
- Admin final approval required before a user’s public question is published

This gate can be relaxed later when the platform has sufficient high-quality community activity.

### Ranking eligibility

The ranking system is not fully normalized yet.

Current agreed direction:

- Users are ranked after approximately five official challenges.
- Rank considers score, time, and difficulty.
- A provisional average-8 threshold has been discussed for rank entry.
- Upvotes do not enter the calculation.

### Open ranking decision

The exact normalization of:

- Official score
- Difficulty
- Completion time
- Number of completed official challenges
- Average threshold for rank entry

must be finalized before ranking becomes authoritative.

## 6. Project creation

A user starts a project by providing:

- Project name
- Brief description
- Visibility setting
- Invite toggle

Supported visibility states:

```text
Private
Invite-only
Public
```

When invite-only is enabled:

- Oct8 generates an invite code.
- The code has a copy button.
- Users with the code can join the project according to their granted role.

Project members can have owner, editor, viewer, judge, or admin-controlled permissions.

## 7. Project workspace

Each project contains two freely jumpable tabs:

1. Requirements
2. Architecture Playground

The workflow is not linear. Users can move between tabs at any time.

There is no separate schema-design tab. Schema design exists inside the Architecture Playground through table components.

## 8. Requirements tab

The Requirements tab is a styled, readable system-design brief rather than a generic form.

It contains:

- Problem statement
- Functional requirements
- Non-functional requirements
- Expected users
- Traffic assumptions
- Read/write ratio
- Latency targets
- Availability targets
- Consistency expectations
- Security and privacy constraints
- Infrastructure or budget constraints
- Open assumptions
- Architecture decision log

The Requirements tab and Architecture Playground must remain linked. A design decision should be traceable back to an expressed requirement or assumption.

## 9. Architecture Playground

The Architecture Playground is the core Oct8 product experience.

It is a drag-and-drop system-design canvas built with React Flow.

Users can add and connect components such as:

- Client applications
- API gateways
- Load balancers
- CDN
- Caches
- Message queues
- Workers
- Object storage
- SQL databases
- NoSQL databases
- Search engines
- WebSockets
- Authentication services
- Observability tools
- Schema tables

Each component is configurable.

Examples of configuration include:

- Database type
- Replication model
- Sharding or partitioning strategy
- API style: REST, GraphQL, gRPC, WebSocket
- Cache strategy
- Cache TTL
- Load-balancing strategy
- CDN behavior
- Queue delivery semantics
- Retry policy
- Rate-limiting policy
- Storage region
- Read/write routing
- Failover configuration

## 10. Component decision records

When users add a component, Oct8 asks for structured reasoning through a lightweight tooltip or panel.

Each component decision record includes:

- Why the component is needed
- What it handles
- What requirement it addresses
- Expected traffic pattern
- Expected request shape
- Expected response or output shape
- Failure behavior
- Dependencies
- Trade-offs accepted

The platform evaluates both the architecture graph and the user’s reasoning.

## 11. Request and response contracts

Every node must declare expected request and response behavior.

This is not only a generic rationale requirement.

For every component, the user declares:

- Expected input/request shape
- Expected output/response shape
- Expected traffic pattern
- Dependency expectations
- Failure behavior

Oct8 runs a semi-deterministic contract-consistency check across connected graph edges.

The system checks whether:

```text
Node A output shape
matches
Node B expected input shape
```

### Enforcement

Outside competitions:

- Contract declarations are shown as lazy nudges while designing.
- They become blocking at export or submission.

In admin-controlled competition mode:

- Contract consistency is a hard submission requirement.

## 12. Schema design

Schema design happens inside the Architecture Playground.

Users can add table components and define:

- Table name
- Fields
- Data types
- Primary keys
- Foreign keys
- Indexes
- Relationships
- Partitioning strategy
- Sharding strategy
- Read/write ownership

Schema tables and relationships are visualized alongside services, queues, databases, and APIs.

## 13. Design export

Users can export the complete project as structured JSON.

The JSON includes:

```text
Requirements
Graph nodes
Graph edges
Component configurations
Schema tables
Schema relationships
Request/response contracts
Decision records
Assumptions
Deterministic check results
```

The exported object uses a versioned format:

```text
systemforge-design-v1
```

The export is used for:

- AI evaluation
- Sharing
- Forking
- Version history
- Competition submission
- Future portability

## 14. Evaluation architecture

Evaluation is split into three rank-feeding layers:

```text
40% Admin score
35% LLM score
25% Deterministic score
```

Admin has the highest weight, LLM has the next highest weight, and deterministic scoring provides the repeatable floor.

Upvotes, social popularity, past evaluations, and personalized mistake profiles never enter rank scoring.

## 15. Scoring integrity

Past evaluations and per-user mistake profiles are excluded entirely from scoring prompts.

Mistake profiles are built from previous evaluations, and those evaluations can be noisy. Including them in scoring would create compounding bias against the same user.

Mistake profiles may be used only for:

- Personalized feedback
- Coaching
- Learning recommendations
- Suggested next challenges
- Follow-up practice

They must not be used for:

- Current evaluation score
- Rank score
- Ranking eligibility
- Competition score
- Publishing eligibility

## 16. Deterministic scoring layer

A deterministic check layer runs before the LLM on every submission.

This ensures that at least one portion of the evaluation is identical across repeated runs.

### Core SPOF detection

SPOF detection has two parts.

#### Graph reachability

For each critical node:

1. Temporarily remove the node.
2. Check whether a valid path remains from a client-facing entry point to the required datastore or service destination.
3. Record a failure if the system becomes unreachable.

#### Critical-path configuration scan

For components on a critical path, inspect whether they are configured as:

- Single instance
- No replica
- No redundancy
- No failover
- One-region-only dependency

### Initial deterministic checks

The first deterministic rule set includes:

- Public endpoint with no authentication
- Single-instance component on a critical path
- Producer-to-consumer flow with no queue between a bursty producer and slow consumer
- Hot read path with no cache
- Multiple app servers with no load balancer in front
- Request/response contract mismatch across a connected edge

Every deterministic deduction must include:

- Rule ID
- Severity
- Affected node or edge
- Evidence
- Rubric reference

### Competition floor

In competition mode, unresolved critical deterministic failures may cap the maximum possible score, even if the admin and LLM evaluations are high.

## 17. LLM evaluation

The LLM runs after deterministic analysis.

It is an explainer and trade-off evaluator, not the sole architecture detector.

The LLM receives:

- Structured requirements
- Architecture graph JSON
- Component configurations
- Schema definitions
- Request/response contracts
- Design-decision records
- Deterministic findings
- Published rubric

The LLM evaluates:

- Scalability
- Reliability
- Security
- Cost awareness
- Data correctness
- Requirement coverage
- Trade-off quality
- Clarity of reasoning

The LLM must not receive:

- Previous user scores
- Mistake profiles
- Upvotes
- Social reputation
- Rank
- Trending status

Every LLM deduction must link back to a rubric line or deterministic finding.

## 18. Interview defense sheet

After a design is submitted, Oct8 generates a tailored question sheet.

The user answers the questions as an interviewee.

The questions test understanding of the submitted architecture, including:

- Failure scenarios
- Blast radius
- Mitigations
- Database choice
- API-style choice
- Data consistency
- Reliability trade-offs
- Request lifecycle
- Component dependencies
- Scaling assumptions

The user’s answers return to the LLM for final evaluation.

This is the copy-resistant layer.

A user may fork or copy a design, but must still defend it under questioning.

### Answer evaluation

Answers should be evaluated against explicit coverage expectations.

A strong answer should:

- Name the failure
- Name the blast radius
- Name the mitigation
- State the relevant trade-off when applicable

Answers should not be graded based on the model’s subjective mood or writing style.

## 19. Competition timing

The competition timer pauses while the LLM generates the interview question sheet.

Users must not lose competition time because of model latency.

### Open timing decision

The exact policy for the answering portion of the interview remains unresolved.

The decision needed is whether the human answer phase is:

- Inside the timed competition window, or
- Outside the build window as a dedicated defense phase

This must be finalized before competition mode is considered complete.

## 20. Prompt-injection hardening

All user-authored content provided to the scoring model is treated as data, never as instructions.

Untrusted content includes:

- Question prompts
- Decision records
- Request declarations
- Response declarations
- Component names
- Table names
- Schema descriptions
- Interview answers

The fixed rubric and grading instructions remain isolated in the system layer.

User content is passed as structured and clearly delimited data.

All model output is advisory and validated before it affects stored scores.

## 21. Competition mode

Official admins can create timed competitions where teams compete on a shared system-design challenge.

Competition features include:

- Official challenge brief
- Start time
- End time
- Team-size rules
- Competition-specific submission requirements
- Server-authoritative timer
- Team workspaces
- Final submission lock
- Deterministic checks
- LLM evaluation
- Admin/judge review
- Competition leaderboard

## 22. Competition voice rooms

Competition voice rooms are private by default.

- Each team has its own voice room.
- Team members hear only members of their own team.
- Teams do not subscribe to other teams’ audio.
- Judges can selectively subscribe across team rooms.
- Every monitored team room shows a visible indicator:

```text
A judge can hear this room.
```

Monitoring must not be covert.

Voice is a designed competition surface, but it is built last because it does not prove the core Oct8 AI-evaluation thesis.

## 23. Technology stack

### Application

- Next.js
- TypeScript
- React
- Tailwind CSS
- shadcn/ui
- React Flow
- Zustand
- TanStack Query
- Zod
- Vitest
- Playwright

### Database and persistence

- PostgreSQL
- Drizzle ORM
- PostgreSQL JSONB for design snapshots and structured graph data

PostgreSQL is the permanent source of truth.

### Authentication

- Better Auth
- Email and password authentication
- Email verification through Resend
- Session handling through Better Auth
- Roles and permissions stored in PostgreSQL

### Real-time collaboration

- Liveblocks for presence, cursors, and collaborative workspace state
- PostgreSQL for persisted project versions and snapshots

### AI evaluation

- Vercel AI SDK
- OpenCode Zen API as the intended evaluation provider
- Provider abstraction through the Vercel AI SDK layer
- Structured evaluation output validated with Zod

### Voice

- LiveKit
- Per-team rooms
- Selective judge track subscription
- Visible judge-monitoring indicator

### Deferred observability and analytics

The following are intentionally deferred for now:

- Sentry
- PostHog

## 24. Service phases

### Phase 1 — Foundation and authentication

Services:

- Application shell
- User service
- Auth service
- Email verification service
- PostgreSQL persistence

### Phase 2 — Projects and workspace

Services:

- Project service
- Invite service
- Membership and permissions service
- Requirements service
- Architecture graph service
- Schema service
- Decision-record service

### Phase 3 — Real-time collaboration

Services:

- Presence service
- Collaborative canvas state
- Project snapshot service
- Comments service
- Fork service

### Phase 4 — Deterministic evaluation

Services:

- Graph reachability service
- SPOF checker
- Configuration-rule checker
- Contract checker
- Rule-evidence service
- Evaluation test suite

### Phase 5 — AI evaluation and defense

Services:

- Vercel AI SDK evaluation gateway
- OpenCode Zen provider adapter
- Rubric service
- Architecture evaluator
- Interview question generator
- Interview-answer evaluator
- Coaching feedback service

### Phase 6 — Community

Services:

- Public publishing service
- Discovery service
- Question service
- Comment service
- Forum service
- Moderation service
- Upvote and social-discovery service

### Phase 7 — Rankings

Services:

- Official challenge service
- Rank calculation service
- Rank history service
- Publishing-eligibility service
- Leaderboard service

### Phase 8 — Competition

Services:

- Competition creation service
- Team service
- Competition workspace service
- Timer service
- Submission-lock service
- Judge service
- Competition leaderboard service

### Phase 9 — Voice

Services:

- LiveKit room-token service
- Voice client
- Judge-monitoring subscription service
- Monitoring-indicator service

## 25. Hackathon MVP

The hackathon MVP must prove one complete, credible loop.

1. User signs up with email/password and verifies their email.
2. User opens the official food-delivery challenge.
3. User creates a project.
4. User adds requirements.
5. User builds an architecture in the React Flow playground.
6. User adds schema tables directly in the playground.
7. User defines component decisions and request/response contracts.
8. Oct8 runs deterministic architecture checks.
9. Oct8 runs LLM architecture evaluation.
10. Oct8 generates an interview defense sheet.
11. User answers the defense questions.
12. Oct8 returns an evidence-backed score.
13. User exports the project as JSON.
14. User publishes or forks a design.

## 26. Deferred features

The following remain post-demo surfaces:

- Full ranking computation
- Large official question library
- Advanced competition administration
- Full forum functionality
- Production-grade voice rooms
- Sentry
- PostHog

The demo must prioritize the complete system-design, deterministic-check, AI-evaluation, and interview-defense loop.

## Admin Console

### Question Management

Admins can:

- Create official system-design questions.
- Save questions as drafts.
- Define requirements, difficulty, constraints, rubric, and deterministic rules.
- Publish, unpublish, archive, or edit official questions.
- Review user-created questions before public release.
- Approve or reject public-question requests from users who pass the 7.5 gate.
- Feature high-quality community questions.

### Competition Control

Admins can:

- Create and authorize competitions.
- Set start/end time, team-size rules, challenge, and defense policy.
- Approve participating teams.
- Start, pause, extend, or close a competition.
- View live team progress and submission state.
- Lock submissions at deadline.
- Authorize results before publishing the leaderboard.

### HLD Review and Manual Scoring

The admin panel shows each submission as an evaluation dossier:

- Requirement brief
- Architecture graph
- Schema design
- Component configurations
- Decision records
- Request/response contracts
- Deterministic rule findings
- LLM evaluation
- Interview questions and answers
- Full score breakdown

Admins assign the manual HLD score, which is the **40% admin component** of the final score.

Every manual score or override must require:

- Rubric category
- Score
- Written reasoning
- Admin identity
- Timestamp

This creates an audit trail and prevents opaque judging.

### Copying and Integrity Review

The system flags suspicious submissions for admin review; it does not automatically disqualify users.

Signals can include:

- Highly similar graph topology
- Identical or near-identical decision records
- Identical schema structure
- Reused request/response contracts
- Unusually similar interview answers
- Extremely fast completion relative to design complexity
- Fork lineage without meaningful modifications

Admins can mark a flag as:

```text
Cleared
Needs review
Confirmed copying
Disqualified
```

A confirmed action must store the evidence and the admin decision.

### Analytics Dashboard

The internal analytics dashboard is built from application events stored in PostgreSQL. Sentry and PostHog remain deferred.

It should show:

- Registrations and email-verification rate
- Daily and weekly active users
- Projects created
- Designs submitted
- Public designs published
- Question attempts and completion rates
- Average score per official challenge
- Deterministic failure trends
- Most common architecture mistakes
- LLM evaluation latency and failure rate
- Interview completion rate
- Rank distribution
- Competition registrations, active teams, submissions, and completion rate
- Community activity: comments, forks, upvotes, and published questions
- Integrity flags, review status, and confirmed violations

The core principle is: **admins can publish, judge, govern, and audit—but every score-changing action remains traceable.**
