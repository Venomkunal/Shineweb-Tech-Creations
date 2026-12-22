export type SolutionIcon =
  | "HeartPulse"
  | "GraduationCap"
  | "ShoppingBag"
  | "Building2"
  | "MonitorCog"
  | "Workflow"
  | "Network"
  | "ShieldCheck"
  | "Server";

export type SolutionType = "industry" | "capability";

export interface SolutionItem {
  _id: string;
  number: string;
  title: string;
  slug: string;
  description: string;
  href: string;
  icon: SolutionIcon;
  tags: string[];
  type: SolutionType;
  order: number;
  active?: boolean;
}

export interface IndustrySolution extends SolutionItem {
  type: "industry";
}

export interface TechnologyCapability extends SolutionItem {
  type: "capability";
}

export interface SolutionsPageData {
  industries: IndustrySolution[];
  capabilities: TechnologyCapability[];
}

export interface SolutionsApiResponse {
  success: boolean;
  data: SolutionsPageData;
  message?: string;
}