export const BUNDLE_LEVELS = {
  level1plus2: ['level1', 'level2'],
  level1plus3: ['level1', 'level3'],
  level2plus3: ['level2', 'level3'],
  level123: ['level1', 'level2', 'level3']
};

export const LEVEL_BLOCKS = [
  {
    icon: '🌰',
    title: 'Try me!',
    text: 'Free Samples',
    color: 'bg-sun',
    subCategory: 'tryme',
    key: 'brain-exercise:tryme'
  },
  {
    icon: '🌱',
    title: 'Level 1',
    text: 'Beginner',
    color: 'bg-sky',
    subCategory: 'level1',
    key: 'brain-exercise:level1'
  },
  {
    icon: '🌲',
    title: 'Level 2',
    text: 'Intermediate',
    color: 'bg-purple-400',
    subCategory: 'level2',
    key: 'brain-exercise:level2'
  },
  {
    icon: '🌳',
    title: 'Level 3',
    text: 'Advanced',
    color: 'bg-mango',
    subCategory: 'level3',
    key: 'brain-exercise:level3'
  },
  {
    icon: '🌱🌲',
    title: 'Level 1 + 2',
    text: 'Offer pack',
    color: 'bg-pink-300',
    subCategory: 'level1plus2',
    key: 'brain-exercise:level1plus2',
    offer: true
  },
  {
    icon: '🌱🌳',
    title: 'Level 1 + 3',
    text: 'Offer pack',
    color: 'bg-teal-300',
    subCategory: 'level1plus3',
    key: 'brain-exercise:level1plus3',
    offer: true
  },
  {
    icon: '🌲🌳',
    title: 'Level 2 + 3',
    text: 'Offer pack',
    color: 'bg-indigo-300',
    subCategory: 'level2plus3',
    key: 'brain-exercise:level2plus3',
    offer: true
  },
  {
    icon: '🌱🌲🌳',
    title: 'Level 1 + 2 + 3',
    text: 'Offer pack',
    color: 'bg-rose-300',
    subCategory: 'level123',
    key: 'brain-exercise:level123',
    offer: true
  }
];
