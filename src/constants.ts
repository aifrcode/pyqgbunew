import { School, Department } from './types';

export const SCHOOLS: School[] = [
  'ICT',
  'Engineering',
  'Management',
  'Biotechnology',
  'Law',
  'Buddhist Studies',
  'Humanities',
  'Vocational Studies'
];

export const DEPARTMENTS: Department[] = [
  { id: 'cs', name: 'Computer Science', school: 'ICT' },
  { id: 'it', name: 'Information Technology', school: 'ICT' },
  { id: 'ai', name: 'Artificial Intelligence', school: 'ICT' },
  { id: 'me', name: 'Mechanical Engineering', school: 'Engineering' },
  { id: 'ce', name: 'Civil Engineering', school: 'Engineering' },
  { id: 'ee', name: 'Electrical Engineering', school: 'Engineering' },
  { id: 'ece', name: 'Electronics & Communication', school: 'Engineering' },
  { id: 'mba', name: 'Business Administration', school: 'Management' },
  { id: 'commerce', name: 'Commerce', school: 'Management' },
  // Add more as needed
];

export const EXAM_TYPES = ['Mid Sem', 'End Sem', 'Special', 'Back Paper'];
export const YEARS = [1, 2, 3, 4, 5];
export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
