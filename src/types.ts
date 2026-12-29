export type Language = 'en' | 'kn';

export type PageRoute =
  | 'home'
  | 'skills'
  | 'training'
  | 'employment'
  | 'schemes'
  | 'about'
  | 'contact'
  | 'login'
  | 'register'
  | 'dashboard'
  | 'admin';

export interface User {
  id: number;
  full_name: string;
  email: string;
  mobile: string;
  village: string;
  user_category: string;
  role: 'user' | 'admin';
  is_active: number;
  created_at: string;
}

export interface Skill {
  id: number;
  slug: string;
  name_en: string;
  name_kn: string;
  description_en: string;
  description_kn: string;
  eligibility_en: string;
  eligibility_kn: string;
  level: string;
  duration_en: string;
  duration_kn: string;
  skills_gained_en: string[];
  skills_gained_kn: string[];
  career_paths_en: string;
  career_paths_kn: string;
  image_key: string;
  is_sample_duration: number;
}

export interface TrainingCentre {
  id: number;
  name_en: string;
  name_kn: string;
  courses_en: string;
  courses_kn: string;
  category: string;
  location_en: string;
  location_kn: string;
  contact_info: string;
  duration_en: string;
  duration_kn: string;
  fees_en: string;
  fees_kn: string;
  eligibility_en: string;
  eligibility_kn: string;
  verification_status: string;
  is_sample: number;
}

export interface Job {
  id: number;
  title_en: string;
  title_kn: string;
  employer_en: string;
  employer_kn: string;
  category: string;
  location_en: string;
  location_kn: string;
  qualification_en: string;
  qualification_kn: string;
  eligibility_en: string;
  eligibility_kn: string;
  deadline: string | null;
  is_deadline_verified: number;
  instructions_en: string;
  instructions_kn: string;
  official_link: string;
  is_sample: number;
  saved_at?: string;
}

export interface Scheme {
  id: number;
  name_en: string;
  name_kn: string;
  category: string;
  purpose_en: string;
  purpose_kn: string;
  eligibility_en: string;
  eligibility_kn: string;
  benefits_en: string;
  benefits_kn: string;
  procedure_en: string;
  procedure_kn: string;
  official_link: string;
}

export interface Opportunity {
  id: number;
  title_en: string;
  title_kn: string;
  category: string;
  summary_en: string;
  summary_kn: string;
  location_en: string;
  location_kn: string;
  verification_label: string;
  official_link: string;
  created_at: string;
}

export interface FeedbackItem {
  id: number;
  user_id?: number | null;
  full_name: string;
  contact: string;
  village: string;
  category: string;
  message: string;
  status: 'New' | 'In Review' | 'Resolved';
  admin_note: string;
  created_at: string;
}

export interface SkillRecommendation {
  skill: Skill;
  score: number;
  reason_en: string;
  reason_kn: string;
}
