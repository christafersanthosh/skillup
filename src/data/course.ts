export type Lesson = {
  id: string;
  title: string;
  duration: string;
};

export type Module = {
  id: string;
  title: string;
  duration: string;
  lessons: Lesson[];
};

export type Course = {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  price: number;
  originalPrice: number;
  duration: string;
  level: string;
  language: string;
  includes: string[];
  outcomes: string[];
  tools: string[];
  modules: Module[];
};

function lessons(moduleIndex: number, titles: string[], duration = "12 min"): Lesson[] {
  return titles.map((title, i) => ({
    id: `m${moduleIndex}-l${i + 1}`,
    title,
    duration,
  }));
}

export const jobReadyDataSkills: Course = {
  slug: "job-ready-data-skills",
  title: "Job-Ready Data Skills",
  subtitle: "Excel + SQL + Power BI + Tableau + AI",
  description:
    "Learn how to work with business data using the tools modern organisations actually use. You will clean messy spreadsheets, write real SQL queries, build dashboards in Power BI and Tableau, and use AI to speed up your analysis — finishing with a capstone project you can show in interviews.",
  price: 299,
  originalPrice: 1999,
  duration: "10–18 hours",
  level: "Beginner → Intermediate",
  language: "English + simple explanations",
  includes: [
    "Recorded lessons",
    "Practice datasets",
    "Assignments",
    "Quizzes",
    "Hands-on projects",
    "Certificate of completion",
  ],
  outcomes: [
    "Clean, analyse and present business data with confidence",
    "Write SQL queries to answer real business questions",
    "Build interactive dashboards in Power BI and Tableau",
    "Use AI tools to analyse data and write summaries faster",
    "Complete a portfolio-ready capstone project",
  ],
  tools: ["Excel", "Power Query", "SQL", "Power BI", "Tableau", "AI Tools"],
  modules: [
    {
      id: "m1",
      title: "Introduction to Data & Business Analytics",
      duration: "45 min",
      lessons: lessons(1, [
        "What data analytics really means",
        "How companies use data every day",
        "Roles, salaries and career paths",
        "Setting up your tools",
      ]),
    },
    {
      id: "m2",
      title: "Excel Fundamentals",
      duration: "1 hr 30 min",
      lessons: lessons(2, [
        "Workbooks, sheets and shortcuts",
        "Formulas and cell references",
        "Sorting, filtering and formatting",
        "Charts that communicate clearly",
        "Assignment: Monthly sales report",
      ]),
    },
    {
      id: "m3",
      title: "Advanced Excel",
      duration: "1 hr 45 min",
      lessons: lessons(3, [
        "VLOOKUP, XLOOKUP and INDEX-MATCH",
        "Pivot tables and pivot charts",
        "Conditional logic with IF and nested formulas",
        "Data validation and clean data habits",
        "Assignment: HR analytics dashboard",
      ]),
    },
    {
      id: "m4",
      title: "Power Query",
      duration: "1 hr",
      lessons: lessons(4, [
        "Importing data from multiple sources",
        "Cleaning and transforming messy data",
        "Merging and appending tables",
        "Refreshable reports",
      ]),
    },
    {
      id: "m5",
      title: "SQL Fundamentals",
      duration: "2 hr",
      lessons: lessons(5, [
        "Databases and tables explained simply",
        "SELECT, WHERE and ORDER BY",
        "Aggregations with GROUP BY",
        "JOINs across tables",
        "Subqueries and CTEs",
        "Assignment: Retail database questions",
      ]),
    },
    {
      id: "m6",
      title: "Power BI",
      duration: "2 hr",
      lessons: lessons(6, [
        "Power BI Desktop tour",
        "Loading and modelling data",
        "Intro to DAX measures",
        "Visuals, slicers and filters",
        "Publishing and sharing reports",
      ]),
    },
    {
      id: "m7",
      title: "Power BI Business Dashboard Project",
      duration: "1 hr 15 min",
      lessons: lessons(7, [
        "Understanding the business problem",
        "Building the data model",
        "Designing the dashboard",
        "Presenting your insights",
      ]),
    },
    {
      id: "m8",
      title: "Tableau",
      duration: "1 hr 30 min",
      lessons: lessons(8, [
        "Tableau basics and interface",
        "Building charts and maps",
        "Dashboards and stories",
        "Project: Sales performance dashboard",
      ]),
    },
    {
      id: "m9",
      title: "AI for Data Analysis",
      duration: "1 hr",
      lessons: lessons(9, [
        "Using AI assistants for data work",
        "Writing prompts that get useful answers",
        "Generating formulas, SQL and summaries",
        "Checking AI output responsibly",
      ]),
    },
    {
      id: "m10",
      title: "Business Communication",
      duration: "45 min",
      lessons: lessons(10, [
        "Telling a story with data",
        "Writing clear insight summaries",
        "Presenting to managers and clients",
      ]),
    },
    {
      id: "m11",
      title: "Final Capstone Project",
      duration: "1 hr 30 min",
      lessons: lessons(11, [
        "Capstone brief and dataset",
        "Analysis and dashboard build",
        "Final presentation and review",
        "Getting your certificate",
      ]),
    },
  ],
};

export const courses: Course[] = [jobReadyDataSkills];

export function getCourse(slug: string): Course | undefined {
  return courses.find((c) => c.slug === slug);
}

export function allLessons(course: Course): { lesson: Lesson; module: Module }[] {
  return course.modules.flatMap((module) => module.lessons.map((lesson) => ({ lesson, module })));
}
