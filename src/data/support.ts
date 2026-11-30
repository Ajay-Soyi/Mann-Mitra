import { SupportListing } from '../types';

export const SUPPORT_LISTINGS: SupportListing[] = [
  {
    id: 'support-individual',
    type: 'individual',
    title: 'Individual Counselling Session',
    providerName: 'Dr. Kavita Rao (Illustrative Demo Profile)',
    role: 'Counselling Psychologist • Young Adult Transitions',
    format: '45-min 1:1 Video or Audio Session',
    schedule: 'Illustrative availability: Mon–Fri evenings',
    description:
      'A confidential space to work through academic stress, career confusion, self-doubt or life transitions with a trained professional.',
    languages: ['English', 'Hindi'],
  },
  {
    id: 'support-group',
    type: 'group',
    title: 'Guided Peer Support Group',
    providerName: 'Rohan Deshmukh (Illustrative Demo Profile)',
    role: 'Facilitator • Career & Early-Work Wellbeing',
    format: '60-min Small Facilitated Group (6–8 people)',
    schedule: 'Illustrative availability: Saturdays, 11:00 AM IST',
    description:
      'Moderated weekly conversations focused on navigating early-career uncertainty, expectations and healthy boundaries.',
    languages: ['English', 'Hindi'],
  },
  {
    id: 'support-educational',
    type: 'educational',
    title: 'Educational Wellness Workshop',
    providerName: 'Meenakshi Iyer (Illustrative Demo Profile)',
    role: 'Wellbeing Educator • Habit & Stress Literacy',
    format: '50-min Interactive Workshop',
    schedule: 'Illustrative availability: Sundays, 5:00 PM IST',
    description:
      'Practical, non-clinical sessions on managing overthinking, building sustainable study routines and communicating needs.',
    languages: ['English'],
  },
];

export const EMERGENCY_HELPLINES = [
  {
    name: 'Tele-MANAS (Government of India)',
    number: '14416 or 1800-891-4416',
    note: '24/7 free, confidential mental health support across India',
  },
  {
    name: 'Kiran Helpline',
    number: '1800-599-0019',
    note: '24/7 toll-free helpline by the Ministry of Social Justice',
  },
  {
    name: 'Emergency Services',
    number: '112',
    note: 'For immediate physical danger or medical emergencies in India',
  },
];

