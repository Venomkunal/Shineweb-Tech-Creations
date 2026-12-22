
export interface Project {
  _id: string;
  title: string;
  slug: string;
  category:
    | "Web Development"
    | "Business Software"
    | "IT Infrastructure";
  description: string;
  image: string;
  tags: string[];
  liveUrl?: string;
  featured: boolean;
  sortOrder: number;
  status: "active" | "inactive";
}

export interface ProjectsResponse {
  success: boolean;
  data: Project[];
  message?: string;
}

export type ProjectCategory =
  | "All Projects"
  | "Web Development"
  | "Business Software"
  | "IT Infrastructure";
