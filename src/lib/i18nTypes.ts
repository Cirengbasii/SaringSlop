import type { ProjectType } from '@/types/spec';

export interface ProjectTypeCopy {
  id: ProjectType;
  label: string;
  hint: string;
}

export interface AppCopy {
  heroTitle: string;
  heroSubtitle: string;
  localBadge: string;
  nav: {
    builder: string;
    polisher: string;
    local: string;
    auditor: string;
    linter: string;
    kit: string;
    faq: string;
    drafts: string;
  };
  topBar: {
    searchPlaceholder: string;
    saveDraft: string;
    aiSettings: string;
    untitled: string;
  };
  sidebarCard: {
    readyTitle: string;
    idleTitle: string;
    readyDesc: string;
    idleDesc: string;
    readyBtn: string;
    idleBtn: string;
  };
  wizard: {
    title: string;
    stepOf: string;
    steps: [string, string, string, string];
    projectName: string;
    projectType: string;
    problemLabel: string;
    problemPlaceholder: string;
    techStack: string;
    selectedCount: string;
    visualStyle: string;
    codeRules: string;
    safetyRules: string;
    activeCount: string;
    entitiesLabel: string;
    entitiesHint: string;
    foldersLabel: string;
    foldersEmpty: string;
    prev: string;
    next: string;
    signalTitle: string;
    readyLabel: string;
    specificity: string;
    guardrails: string;
    uiPrecision: string;
  };
  quality: {
    readiness: string;
    optimal: string;
    needsPolish: string;
    slopRisk: string;
    tokenTitle: string;
    bloatRisk: string;
    fullKitLabel: string;
    linterTitle: string;
    flagSingle: string;
    flagPlural: string;
    allClean: string;
    fixBtn: string;
    moreFlags: string;
  };
  output: {
    lines: string;
    tokens: string;
    preview: string;
    edit: string;
    reset: string;
    enhance: string;
    enhancing: string;
    aiEnhanced: string;
    copy: string;
    copied: string;
    writeLocal: string;
    downloadZip: string;
  };
  projectTypes: ProjectTypeCopy[];
}
