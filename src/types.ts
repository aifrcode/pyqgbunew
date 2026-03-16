export type School = 'ICT' | 'Engineering' | 'Management' | 'Biotechnology' | 'Law' | 'Buddhist Studies' | 'Humanities' | 'Vocational Studies';

export type Department = {
  id: string;
  name: string;
  school: School;
};

export type ExamType = 'Mid Sem' | 'End Sem' | 'Special' | 'Back Paper';

export type Paper = {
  id: string;
  title: string;
  school: School;
  department: string;
  subject: string;
  year: number; // 1, 2, 3, 4, 5
  semester: number; // 1-10
  examType: ExamType;
  examYear: number; // e.g., 2023
  fileUrl: string;
  uploadedBy: string; // User ID
  uploadedByName: string;
  createdAt: any; // Timestamp
  status: 'pending' | 'approved' | 'rejected';
  downloadCount: number;
};

export type UserRole = 'student' | 'admin';

export type UserProfile = {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  school?: School;
  department?: string;
  createdAt: any;
};
