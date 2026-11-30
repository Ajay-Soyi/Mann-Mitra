import { DailyStep } from '../types';

export const DAILY_STEPS_DATA: DailyStep[] = [
  // Mind
  {
    id: 'mind-three-thoughts',
    title: 'Write down three thoughts',
    description: 'Put three swirling thoughts on paper or in a note to give your mind a little breathing room.',
    category: 'Mind',
    estimatedTime: '5 mins',
    coinsReward: 10,
  },
  {
    id: 'mind-reflect-day',
    title: 'Spend five minutes reflecting on your day',
    description: 'Pause quietly and notice one moment that felt okay or meaningful today.',
    category: 'Mind',
    estimatedTime: '5 mins',
    coinsReward: 10,
  },
  {
    id: 'mind-phone-break',
    title: 'Take a short break from your phone',
    description: 'Step away from screens and notifications for 15 minutes to reset your attention.',
    category: 'Mind',
    estimatedTime: '15 mins',
    coinsReward: 15,
  },

  // Body
  {
    id: 'body-walk',
    title: 'Take a 15-minute walk',
    description: 'Walk at your own pace—around your room, hostel corridor, terrace or street.',
    category: 'Body',
    estimatedTime: '15 mins',
    coinsReward: 15,
  },
  {
    id: 'body-stretch',
    title: 'Stretch for five minutes',
    description: 'Gently roll your shoulders, neck and back to release tension from sitting.',
    category: 'Body',
    estimatedTime: '5 mins',
    coinsReward: 10,
  },
  {
    id: 'body-water',
    title: 'Drink a glass of water and pause for a moment',
    description: 'Hydrate slowly and take three calm breaths before moving to your next task.',
    category: 'Body',
    estimatedTime: '2 mins',
    coinsReward: 5,
  },

  // Connection
  {
    id: 'conn-message-trust',
    title: 'Message someone you trust',
    description: 'Send a simple hello or share how your week is going with a friend or family member.',
    category: 'Connection',
    estimatedTime: '5 mins',
    coinsReward: 15,
  },
  {
    id: 'conn-short-convo',
    title: 'Have a short conversation with someone',
    description: 'Talk briefly with a classmate, colleague, neighbour or friend without rushing.',
    category: 'Connection',
    estimatedTime: '10 mins',
    coinsReward: 15,
  },
  {
    id: 'conn-share-positive',
    title: 'Share something positive with a friend',
    description: 'Send a small note of appreciation, a helpful link or a kind memory to someone.',
    category: 'Connection',
    estimatedTime: '5 mins',
    coinsReward: 10,
  },

  // Personal Growth
  {
    id: 'growth-avoided-task',
    title: "Spend 20 minutes on a task you've been avoiding",
    description: 'Set a gentle 20-minute timer just to start—you do not have to finish everything.',
    category: 'Personal Growth',
    estimatedTime: '20 mins',
    coinsReward: 20,
  },
  {
    id: 'growth-learn-new',
    title: 'Learn something new for 15 minutes',
    description: 'Read an article, practise a skill or explore a topic purely out of curiosity.',
    category: 'Personal Growth',
    estimatedTime: '15 mins',
    coinsReward: 15,
  },
  {
    id: 'growth-handled-well',
    title: 'Write down one thing you handled well today',
    description: 'Acknowledge one small effort, boundary or decision you made today.',
    category: 'Personal Growth',
    estimatedTime: '5 mins',
    coinsReward: 10,
  },
];

