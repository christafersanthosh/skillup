# SkillUp — Practical Learning & Educator Platform

**A full-stack online learning platform for discovering practical courses, learning at your own pace, and connecting with educators.**

SkillUp is an education-business MVP designed to bring learners and educators together through affordable, career-oriented courses. The platform currently demonstrates course discovery, learner accounts, course enrolment, a student dashboard, lesson navigation, and an AI-powered learning assistant.

The business vision is to help students and working professionals build practical skills through structured learning, while creating a pathway for independent educators to offer courses and tutoring through SkillUp as the educator network grows.

> **Important:** SkillUp is an MVP and business concept in development, not yet a fully launched commercial service. Course content, instructor onboarding, payment processing, operational workflows, and production deployment must be verified before accepting real learners or payments. Screenshots demonstrate the current application interface; they do not imply that every capability is production-ready.

---

## Project Overview

SkillUp is designed around two groups:

- **Learners** who want accessible, practical courses and a clear way to track their learning.
- **Educators** who may want to teach, create learning material, or offer tutoring opportunities through the platform.

### Current learner journey

1. Discover courses through the course catalogue.
2. Create an account and sign in.
3. Enrol in a course.
4. Access the course learning area and lesson list.
5. Track course progress from the student dashboard.
6. Ask the AI Tutor for help understanding a topic.

The educator-facing business model is planned to grow around instructor applications, educator profiles, course contributions, and tutoring enquiries. These workflows should be treated as planned capabilities until they are implemented and tested.

---

## Application Screenshots

### 1. SkillUp Homepage

The landing page introduces SkillUp, highlights the learning proposition, and directs visitors towards available courses.

![SkillUp Homepage](https://raw.githubusercontent.com/christafersanthosh/skillup/main/screenshots/dashboard%20%282%29.png)

### 2. Course Catalogue

Learners can browse the available course offering and review course topics, level, estimated duration, and displayed pricing.

![SkillUp Course Catalogue](https://raw.githubusercontent.com/christafersanthosh/skillup/main/screenshots/courses.png)

### 3. Student Dashboard

The learner dashboard provides an overview of enrolled learning and course progress.

![SkillUp Student Dashboard](https://raw.githubusercontent.com/christafersanthosh/skillup/main/screenshots/student-dashboard.png)

### 4. Course Learning Experience

The course area presents lesson navigation, learning progress, and the course content experience.

![SkillUp Course Learning Experience](https://raw.githubusercontent.com/christafersanthosh/skillup/main/screenshots/course-analysis.png)

### 5. AI Tutor

The AI Tutor interface lets a learner submit a question or confusing passage and request a simplified explanation.

![SkillUp AI Tutor](https://raw.githubusercontent.com/christafersanthosh/skillup/main/screenshots/AI-Chatboat.png)

### 6. Database Structure

A visual reference to the project's database structure and supporting implementation.

![SkillUp Database Structure](https://raw.githubusercontent.com/christafersanthosh/skillup/main/screenshots/database%20stucture.png)

---

## Core Capabilities

### Learner Experience

- Course discovery and catalogue browsing
- Learner registration and sign-in
- Course enrolment flow
- Student dashboard
- Course lesson navigation
- Learning progress display
- AI Tutor question-and-explanation interface

### Educator and Tutoring Direction

SkillUp is intended to create an opportunity for educators to approach the platform and express interest in teaching or tutoring. The longer-term educator workflow may include:

- Educator interest and application form
- Review and approval of educator applications
- Public instructor profiles
- Course proposal and content submission
- Learner-to-educator tutoring enquiries

These are roadmap items unless explicitly implemented in the current application.

### Business Direction

SkillUp aims to build a practical learning marketplace with:

- Affordable, job-oriented courses
- Self-paced digital learning
- A growing network of independent educators
- Potential tutoring and instructor-led learning
- A learner experience that supports continued progress

---

## Application Workflow

```text
                       SKILLUP PLATFORM
                              |
                +-------------+-------------+
                |                           |
             LEARNER                     EDUCATOR
                |                           |
          Visit website              Express interest
                |                           |
          Browse courses             Apply to teach
                |                           |
          Create account             Application review
                |                           |
          Enrol in course             Educator onboarding
                |                           |
          Open course                 Teach / offer tutoring
                |                           |
          View lessons                     |
                |                           |
          Track progress                   |
                |                           |
          Ask AI Tutor                     |
                |                           |
                +-------------+-------------+
                              |
                       Skill development
```

The learner path reflects the current MVP direction. The educator path describes the intended business workflow and should not be interpreted as fully implemented.

---

## High-Level Architecture

```text
                    WEB BROWSER
                         |
                         v
              REACT FRONTEND APPLICATION
                         |
                         v
              TANSTACK START APPLICATION
                         |
           +-------------+-------------+
           |             |             |
           v             v             v
         AUTH          COURSE        AI TUTOR
       WORKFLOW        WORKFLOW      REQUESTS
           |             |             |
           +-------------+-------------+
                         |
                         v
                     SUPABASE
           +-------------+-------------+
           |             |             |
           v             v             v
      AUTHENTICATION  DATABASE       STORAGE
                      (POSTGRES)     (ASSETS)
                         |
                         v
                LEARNER / COURSE DATA
```

This is a conceptual view of the application structure based on the technologies used in the project. Exact request paths and deployed infrastructure may differ by environment.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript |
| Application framework | TanStack Start |
| Styling | Tailwind CSS |
| Backend services | Supabase |
| Authentication | Supabase Auth |
| Database | PostgreSQL through Supabase |
| File storage | Supabase Storage |
| AI learning assistance | AI Tutor integration |

---

## Local Development

### Prerequisites

- Node.js
- npm
- Git

### Setup

```bash
git clone https://github.com/christafersanthosh/skillup.git
cd skillup
npm install
```

Create a local `.env` file using the variable names and placeholders in `.env.example`. Add your own Supabase and AI service configuration locally.

### Start the development server

```bash
npm run dev
```

Open the local URL printed by the development server.

### Production Build

```bash
npm run build
```

Use the deployment instructions for the hosting platform selected for your environment. Do not commit `.env` files, service-role keys, or other secrets.

---

## Configuration and Security Notes

- Keep environment-specific credentials in `.env`.
- Never expose a Supabase service-role key in browser code.
- Use the public/publishable key only in the client where appropriate.
- Configure and test database Row Level Security (RLS) policies before handling real learner data.
- Do not use real student or payment information in demo environments.
- Verify authentication, enrolment permissions, file access, and AI service limits before production launch.

---

## Roadmap

- Complete and verify educator application and onboarding workflows.
- Add educator profiles and course submission/review tools.
- Build assignment submission and teacher feedback workflows.
- Verify payment provider integration and order/access handling before commercial use.
- Improve course administration and content publishing.
- Add production monitoring, privacy controls, and deployment hardening.
- Connect a custom domain when the business is ready to launch.

---

## Project Status

**Current stage: Working MVP / business concept in development.**

The current application demonstrates the learner-facing course discovery and learning experience. SkillUp's broader goal is to become an education platform where learners can find practical courses and educators can approach the platform to teach or provide tutoring.

---

## Repository

[GitHub — christafersanthosh/skillup](https://github.com/christafersanthosh/skillup)

---

**SkillUp — Learn. Build. Grow.**
