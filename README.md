SkillUp — A Practical Learning Platform
Learn. Build. Grow.

SkillUp is an emerging online education business designed to connect learners with practical, career-oriented courses and, as the educator network grows, connect learners with skilled instructors for tutoring and teaching.

The platform is being built around an accessible learning experience: discover a course, enrol, learn at your own pace, track progress, and get help from an AI learning assistant.
Current stage: SkillUp has a working web application and an early-stage MVP. Course discovery, learner sign-in, enrolment flow, a student dashboard, course learning pages and the AI Tutor have been demonstrated locally. Public launch readiness still depends on production deployment, verified payment processing, published lesson content, and completion of educator onboarding and administration workflows. Screenshots show the current application, not a guarantee that every planned service is already live.

Website preview
Homepage

Course catalogue

Student dashboard

Course learning experience

AI Tutor

Current codebase structure

The business
SkillUp is intended to serve learners who want practical skills for education, work and career development. The initial course direction focuses on data and workplace tools, with an affordable course offering and a future option to learn directly from independent educators.
Value for learners
- Practical, job-oriented learning rather than theory alone.
- Structured courses with modules and lessons.
- A learner account and dashboard.
- Course enrolment and learning progress.
- An AI Tutor to help explain confusing concepts.
- A future pathway to request tutoring from instructors.
Value for educators
SkillUp's planned educator programme will invite knowledgeable instructors to apply to teach or offer tutoring. The intended onboarding process includes subject expertise, qualifications, experience, application review and approval before an educator is listed.
Business model direction
- Paid self-paced courses.
- Instructor-led tutoring or live classes.
- Future educator revenue-sharing arrangements.
- Additional courses and learning programmes as the platform expands.
Pricing, payment collection, instructor commissions and refund terms must be finalized and published before commercial launch. A price displayed in the current interface should not be interpreted as confirmation that live payment processing is enabled.
Product capabilities
Demonstrated in the current MVP
- Public homepage and course catalogue.
- Course search and category/level filtering interface.
- User authentication integration.
- Course enrolment flow.
- Student dashboard showing enrolled courses.
- Course learning page with module and lesson navigation.
- Lesson completion and progress interface.
- AI Tutor interface for learner questions.
Planned / still to be completed and verified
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
The educator workflow describes the intended business process; it should not be considered implemented until the application and review features are built and tested.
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
      PAGES[Home · Courses · Course Player]
      DASH[Student Dashboard]
      AI[AI Tutor interface]
    end

    subgraph Backend["Application and service layer"]
      APP[TanStack Start application]
      AUTH[Supabase Auth]
      API[Server routes / application logic]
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
    WEB --> AI
    PAGES --> APP
    DASH --> APP
    AI --> TUTOR
    APP --> AUTH
    APP --> API
    API --> DB
    API --> STORE
    DB --- RLS
    TUTOR --> API
```
This is a logical, high-level view of the intended/current application components, not a verified deployment topology. Exact server routes, AI provider configuration, database tables and access policies should be documented from the implementation as they are audited.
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

Keep .env out of Git. Never place a Supabase service-role key or other privileged secret in browser code, public files, screenshots, or the repository. Privileged keys must remain server-side.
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
