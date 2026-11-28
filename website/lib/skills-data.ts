export interface Skill {
  name: string;
  displayName: string;
  description: string;
}

export interface Category {
  name: string;
  skills: Skill[];
}

export const categories: Category[] = [
  {
    name: "Setup",
    skills: [
      {
        name: "hig-project-context",
        displayName: "Project Context",
        description:
          "Creates a shared design context document so other HIG skills can tailor guidance to your app without repetitive questions.",
      },
    ],
  },
  {
    name: "Platforms",
    skills: [
      {
        name: "hig-platforms",
        displayName: "Platforms",
        description:
          "Platform-specific design guidance for iOS, iPadOS, macOS, tvOS, visionOS, watchOS, and games.",
      },
    ],
  },
  {
    name: "Foundations",
    skills: [
      {
        name: "hig-foundations",
        displayName: "Foundations",
        description:
          "Visual design foundations including color, typography, layout, icons, materials, motion, accessibility, and more.",
      },
    ],
  },
  {
    name: "Patterns",
    skills: [
      {
        name: "hig-patterns",
        displayName: "Patterns",
        description:
          "UX patterns for onboarding, navigation, modality, feedback, drag-and-drop, searching, settings, and more.",
      },
    ],
  },
  {
    name: "Components",
    skills: [
      {
        name: "hig-components-content",
        displayName: "Content",
        description:
          "Content display components: charts, collections, image views, web views, and more.",
      },
      {
        name: "hig-components-layout",
        displayName: "Layout",
        description:
          "Layout and organization: sidebars, split views, tab bars, windows, lists, and more.",
      },
      {
        name: "hig-components-menus",
        displayName: "Menus & Actions",
        description:
          "Menus and actions: buttons, context menus, toolbars, menu bar, pop-up buttons, and more.",
      },
      {
        name: "hig-components-search",
        displayName: "Search",
        description:
          "Search and navigation: search fields, page controls, path controls.",
      },
      {
        name: "hig-components-dialogs",
        displayName: "Dialogs",
        description:
          "Dialogs and overlays: alerts, action sheets, sheets, popovers, digit entry views.",
      },
      {
        name: "hig-components-controls",
        displayName: "Controls",
        description:
          "Input controls: pickers, toggles, sliders, text fields, segmented controls, and more.",
      },
      {
        name: "hig-components-status",
        displayName: "Status",
        description:
          "Status and progress: progress indicators, status bars, activity rings.",
      },
      {
        name: "hig-components-system",
        displayName: "System",
        description:
          "System experiences: widgets, Live Activities, notifications, App Clips, complications, and more.",
      },
    ],
  },
  {
    name: "Inputs",
    skills: [
      {
        name: "hig-inputs",
        displayName: "Inputs",
        description:
          "Input methods: gestures, keyboards, Apple Pencil, pointers, game controllers, Digital Crown, and more.",
      },
    ],
  },
  {
    name: "Technologies",
    skills: [
      {
        name: "hig-technologies",
        displayName: "Technologies",
        description:
          "Apple technology integrations: Siri, Apple Pay, HealthKit, ARKit, Sign in with Apple, and more.",
      },
    ],
  },
];
