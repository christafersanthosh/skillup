SkillUp — A Practical Learning Platform
Learn. Build. Grow.

SkillUp is an emerging online education business designed to connect learners with practical, career-oriented courses and, as the educator network grows, connect learners with skilled instructors for tutoring and teaching.

The platform is being developed around a simple learning journey: discover a course, enrol, learn at your own pace, track progress, and get help from an AI learning assistant.
Current stage: SkillUp has a working MVP. The current application demonstrates course discovery, learner sign-in, an enrolment flow, a student dashboard, course-learning pages and an AI Tutor interface. Production launch still requires verification of live payments, published course content, educator onboarding, administration workflows and deployment readiness. Planned features are identified separately below.

Website preview
The images below use the exact filenames currently present in the repository's screenshots/ folder.
Homepage

Course catalogue

Student dashboard

Course learning experience

AI Tutor

Backend / project structure

The business
SkillUp aims to serve learners who want practical skills for education, work and career development. The initial course direction focuses on data and workplace tools, with affordable self-paced learning and a future option to learn directly from independent educators.
Value for learners
- Practical, job-oriented learning.
- Structured courses with modules and lessons.
- A learner account and dashboard.
- Course enrolment and learning progress.
- An AI Tutor interface to help explain learning topics.
- A future pathway to request tutoring from instructors.
Value for educators
SkillUp plans to invite knowledgeable educators to apply to teach or offer tutoring in their areas of expertise. The intended onboarding process includes subject expertise, qualifications, experience, application review and approval before an educator is listed.
Business model direction
- Paid self-paced courses.
- Instructor-led tutoring or live classes.
- Potential educator revenue-sharing arrangements.
- Additional courses and learning programmes as the platform expands.
Pricing, payment collection, instructor commissions and refund terms must be finalized before commercial launch. A price displayed in the current interface should not be interpreted as confirmation that live payment processing is enabled.
Product capabilities
Demonstrated in the current MVP
- Public homepage and course catalogue.
- Course search and category/level filtering interface.
- Authentication integration.
- Course enrolment flow.
- Student dashboard showing enrolled courses.
- Course learning page with module and lesson navigation.
- Lesson completion and progress interface.
- AI Tutor interface for learner questions.
Planned or still to be completed and verified
- Public production deployment and custom domain.
- Live payment gateway, order confirmation and refund handling.
- Complete lesson video and downloadable learning content.
- Assignment submission and instructor evaluation workflow.
- Educator application, verification and approval.
- Teacher dashboard for course and tutoring management.
- Admin dashboard and operational reporting.
- Production security, privacy, backup and monitoring checks.
Learner journey
```mermaid
flowchart TD
    A[Visit SkillUp website] --> B[Browse course catalogue]
    B --> C[Open course details]
    C --> D[Create account or sign in]
    D --> E[Enrol in a course]
    E --> F[Open student dashboard]
    F --> G[Study modules and lessons]
    G --> H[Track lesson completion]
    G --> I[Ask the AI Tutor]
    H --> J[Continue learning]
    I --> J
```
Educator journey — planned workflow
```mermaid
flowchart TD
    A[Educator visits SkillUp] --> B[Read Teach with SkillUp information]
    B --> C[Submit educator application]
    C --> D[SkillUp reviews profile and expertise]
    D --> E{Application decision}
    E -->|Approved| F[Educator onboarding]
    E -->|More information needed| G[Request additional details]
    E -->|Declined| H[Notify applicant]
    F --> I[Create or contribute to courses]
    F --> J[Offer tutoring]
```
The educator journey describes the intended business process. It should not be considered operational until the application and review features are implemented and tested.
High-level system architecture
```mermaid
flowchart TB
    subgraph Users
      L[Learners]
      T[Educators]
      A[Platform Admin]
    end

    subgraph Frontend["SkillUp web application"]
      WEB[React UI]
      PAGES[Home and course catalogue]
      DASH[Student dashboard]
      PLAYER[Course learning pages]
      AI[AI Tutor interface]
    end

    subgraph Backend["Application and service layer"]
      APP[TanStack Start application]
      AUTH[Supabase Auth]
      API[Server routes and application logic]
      TUTOR[AI Tutor service integration]
    end

    subgraph Data["Supabase platform"]
      DB[(PostgreSQL database)]
      STORE[Supabase Storage]
      RLS[Row Level Security]
    end

    L --> WEB
    T --> WEB
    A --> WEB
    WEB --> PAGES
    WEB --> DASH
    WEB --> PLAYER
    WEB --> AI
    PAGES --> APP
    DASH --> APP
    PLAYER --> APP
    AI --> TUTOR
    APP --> AUTH
    APP --> API
    API --> DB
    API --> STORE
    DB --- RLS
    TUTOR --> API
```
This is a high-level logical view of the application components, not a verified production deployment topology. Exact routes, AI provider configuration, database tables and access policies should be documented from the implementation as they are audited.
Technology stack
Area	Technology
Application framework	TanStack Start
Frontend	React
Language	TypeScript
Styling	Tailwind CSS
Authentication	Supabase Auth
Database	Supabase / PostgreSQL
File storage	Supabase Storage
Development and build	Vite


Local development
Prerequisites
- Node.js
- npm
- Git
1. Clone the repository
git clone https://github.com/christafersanthosh/skillup.git
cd skillup
2. Install dependencies
npm install
3. Configure environment variables
Create a local .env file based on .env.example and provide the required Supabase configuration.

Keep .env out of Git. Never place a Supabase service-role key or other privileged secret in browser code, public files, screenshots or the repository. Privileged keys must remain server-side.
4. Run the development server
npm run dev
Open the local address printed in the terminal.
5. Build the application
npm run build
Business and launch roadmap
1. Stabilize the learner experience — test registration, login, enrolment, dashboard and lesson progress.
2. Publish real course content — upload complete lessons, resources and practical assignments.
3. Launch educator onboarding — build application, review, approval and teacher tools.
4. Complete commercial operations — configure payment gateway, receipts, refunds, pricing and educator payouts.
5. Prepare public launch — connect a custom domain, publish legal policies, verify security and monitor the production service.
Get in touch
SkillUp is being developed as an independent education initiative. Learners and educators interested in practical, career-oriented learning can follow the platform as its public launch and educator programme take shape.

SkillUp — Learn. Build. Grow.
