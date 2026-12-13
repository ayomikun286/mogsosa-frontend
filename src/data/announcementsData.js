export const ANNOUNCEMENT_CATEGORIES = [
  { id: "all", label: "All" },
  { id: "general-news", label: "General News" },
  { id: "meetings-and-events", label: "Meetings and Events" },
];

export const ANNOUNCEMENT_PRIORITIES = [
  { id: "all", label: "All" },
  { id: "urgent", label: "Urgent" },
  { id: "important", label: "Important" },
  { id: "general", label: "General" },
];

export const ANNOUNCEMENTS_LIST = [
  {
    id: "scheduled-notice-awaiting-publication",
    priority: "general",
    priorityLabel: "General",
    categoryId: "general-news",
    categoryLabel: "General News",
    date: "1 December 2026",
    isDemo: true,
    title: "Example: Scheduled notice awaiting publication",
    content:
      "Demonstrates a scheduled announcement in the administration area.",
  },
  {
    id: "registration-opening-date-to-be-announced",
    priority: "important",
    priorityLabel: "Important",
    categoryId: "general-news",
    categoryLabel: "General News",
    date: "18 November 2026",
    isDemo: true,
    title: "Example: Registration opening date to be announced",
    content:
      "Online registration will open after the association approves the process. This example shows how a high-priority notice appears. When registration opens, each old student will apply once, choosing the year their set graduated. The set's chairman or appointed verifier will then confirm the application. Registering does not by itself make anyone a verified member.",
  },
  {
    id: "notice-of-annual-general-meeting",
    priority: "urgent",
    priorityLabel: "Urgent",
    categoryId: "meetings-and-events",
    categoryLabel: "Meetings and Events",
    date: "15 November 2026",
    isDemo: true,
    title: "Example: Notice of Annual General Meeting",
    content:
      "This example shows how a formal meeting notice appears. Notice is hereby given that the Annual General Meeting of the association will hold on the date shown on the events page. All verified members are invited to attend in person or online. The agenda will include the welcome address, adoption of the minutes of the previous meeting, officers' reports, matters arising, and school development priorities.",
  },
  {
    id: "website-preview-launched",
    priority: "general",
    priorityLabel: "General",
    categoryId: "general-news",
    categoryLabel: "General News",
    date: "1 November 2026",
    isDemo: true,
    title: "Example: Website preview launched",
    content:
      "This demonstration notice shows how general announcements about site updates and public records are shared with old students.",
  },
];