export const COURSE_METADATA = {
  'CS 201': {
    code: 'CS 201',
    category: 'Computer Science',
    difficulty: 'Intermediate',
    rating: 4.9,
    reviewCount: 148,
    instructor: {
      name: 'Prof. Arjun Mehta',
      role: 'Algorithms & Systems Lead',
      bio: '8+ years teaching data structures, competitive programming, and interview fundamentals with visual dry runs.',
      officeHours: 'Tue & Thu · 6:00 PM IST',
    },
    milestones: [
      'Master asymptotic time & space complexity',
      'Implement arrays, stacks, queues & linked lists',
      'Traverse binary trees and weighted graphs confidently',
    ],
    chapters: [
      {
        id: 'cs201-c1',
        title: 'Chapter 1: Complexity & Linear Structures',
        lessons: [
          {
            id: 'cs201-l1',
            title: '1.1 Big-O Notation & Memory Models',
            durationMin: 18,
            durationSec: 1080,
            youtubeId: '8hly31xKli0',
            topics: ['Asymptotic Growth', 'Worst vs Average Case', 'Contiguous Memory'],
            summary:
              'Understand how runtime scales with input size n using Big-O, Theta, and Omega bounds, and see why array indexing is O(1).',
            pdfPages: [
              'Page 1 — Asymptotic Analysis: Big-O measures the upper bound growth rate as input size n approaches infinity. Common tiers: O(1) < O(log n) < O(n) < O(n log n) < O(n^2).',
              'Page 2 — Space vs Time Tradeoffs: Caching intermediate lookups in hash tables trades O(n) memory to reduce nested O(n^2) loops down to O(n).',
            ],
            importantQuestions: [
              {
                q: 'Why is binary search O(log n) while linear search is O(n)?',
                a: 'Binary search halves the remaining search interval after every comparison, taking at most log2(n) steps on sorted arrays.',
              },
              {
                q: 'What is the amortized cost of appending to a dynamic array?',
                a: 'O(1) amortized, because resizing by doubling occurs infrequently enough that total copy work stays linear across n pushes.',
              },
            ],
            mcqs: [
              {
                id: 'cs201-q1',
                question: 'Which time complexity grows slowest for large n?',
                options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(n^2)'],
                correctIndex: 1,
                explanation: 'Logarithmic time O(log n) increases by just 1 step whenever input size doubles.',
              },
              {
                id: 'cs201-q2',
                question: 'Accessing element arr[42] in a standard array takes:',
                options: ['O(1)', 'O(log n)', 'O(n)', 'O(42)'],
                correctIndex: 0,
                explanation: 'Arrays use contiguous memory addresses: base_address + index * element_size is computed in constant time.',
              },
            ],
          },
          {
            id: 'cs201-l2',
            title: '1.2 Linked Lists, Stacks & Queues',
            durationMin: 22,
            durationSec: 1320,
            youtubeId: '8hly31xKli0',
            topics: ['Singly & Doubly Linked Lists', 'LIFO Stacks', 'FIFO Queues'],
            summary:
              'Build pointer-based linked nodes, implement Undo stacks, and design task scheduling queues.',
            pdfPages: [
              'Page 1 — Pointer Nodes: Unlike arrays, linked lists allow O(1) insertion at head without shifting elements, at the cost of O(n) random access.',
              'Page 2 — Stack & Queue Applications: Stacks power function call frames and balanced parentheses checks; queues power BFS and print spoolers.',
            ],
            importantQuestions: [
              {
                q: 'How do you detect a cycle in a linked list in O(1) extra space?',
                a: 'Use Floyd’s Tortoise and Hare algorithm with slow (1 step) and fast (2 steps) pointers; if a cycle exists, they collide.',
              },
            ],
            mcqs: [
              {
                id: 'cs201-q3',
                question: 'Which data structure follows Last-In, First-Out (LIFO)?',
                options: ['Queue', 'Stack', 'Linked List', 'Min-Heap'],
                correctIndex: 1,
                explanation: 'A stack pushes and pops from the same top end, making the most recent element come out first.',
              },
            ],
          },
        ],
      },
      {
        id: 'cs201-c2',
        title: 'Chapter 2: Trees, Graphs & Shortest Paths',
        unlockRequirement: 1,
        lessons: [
          {
            id: 'cs201-l3',
            title: '2.1 Binary Search Trees & Traversals',
            durationMin: 25,
            durationSec: 1500,
            youtubeId: '8hly31xKli0',
            topics: ['Inorder Traversal', 'BST Invariant', 'Height Balance'],
            summary:
              'Explore preorder, inorder, and postorder recursion and maintain sorted lookups in Binary Search Trees.',
            pdfPages: [
              'Page 1 — BST Property: Left subtree keys < node key < right subtree keys. Inorder traversal produces keys in ascending sorted order.',
              'Page 2 — Balanced Trees: Degenerate skewed trees degrade to O(n); balanced height keeps search at O(log n).',
            ],
            importantQuestions: [
              {
                q: 'Which tree traversal prints a Binary Search Tree in sorted order?',
                a: 'Inorder traversal (Left → Root → Right) visits every key from smallest to largest.',
              },
            ],
            mcqs: [
              {
                id: 'cs201-q4',
                question: 'Which traversal visits Root after both Left and Right subtrees?',
                options: ['Preorder', 'Inorder', 'Postorder', 'Level-order'],
                correctIndex: 2,
                explanation: 'Postorder follows Left → Right → Root, commonly used for deleting trees safely.',
              },
            ],
          },
          {
            id: 'cs201-l4',
            title: '2.2 Graph BFS, DFS & Dijkstra Intro',
            durationMin: 27,
            durationSec: 1620,
            youtubeId: '8hly31xKli0',
            topics: ['Adjacency List', 'Breadth-First Search', 'Depth-First Search'],
            summary:
              'Represent networks with adjacency lists and find shortest unweighted paths using BFS.',
            pdfPages: [
              'Page 1 — Graph Representations: Sparse graphs prefer adjacency lists O(V + E) over adjacency matrices O(V^2).',
              'Page 2 — BFS vs DFS: BFS explores level-by-level with a queue to find shortest unweighted paths; DFS dives deep with recursion or a stack.',
            ],
            importantQuestions: [
              {
                q: 'Why do we need a visited set during BFS/DFS on graphs?',
                a: 'Graphs can contain cycles; tracking visited vertices prevents infinite loops and redundant work.',
              },
            ],
            mcqs: [
              {
                id: 'cs201-q5',
                question: 'Which algorithm finds the shortest path in an unweighted graph?',
                options: ['DFS', 'BFS', 'QuickSort', 'Preorder'],
                correctIndex: 1,
                explanation: 'BFS visits vertices in order of distance (edge count) from the source.',
              },
            ],
          },
        ],
      },
    ],
  },
  'CS 105': {
    code: 'CS 105',
    category: 'Computer Science',
    difficulty: 'Beginner',
    rating: 4.8,
    reviewCount: 214,
    instructor: {
      name: 'Neha Verma',
      role: 'Frontend Engineering Mentor',
      bio: 'Builds accessible web interfaces and teaches practical HTML5, CSS Grid, and DOM JavaScript.',
      officeHours: 'Mon & Wed · 5:30 PM IST',
    },
    milestones: [
      'Write clean semantic HTML5 pages',
      'Build responsive layouts with Flexbox & Grid',
      'Handle interactive DOM events and forms',
    ],
    chapters: [
      {
        id: 'cs105-c1',
        title: 'Chapter 1: Semantic HTML & Modern CSS',
        lessons: [
          {
            id: 'cs105-l1',
            title: '1.1 Semantic HTML5 Document Structure',
            durationMin: 16,
            durationSec: 960,
            youtubeId: 'kUMe1FH4CHE',
            topics: ['Landmarks', 'Accessibility', 'Forms & Labels'],
            summary:
              'Structure headings, landmarks (<header>, <main>, <footer>), and accessible form controls.',
            pdfPages: [
              'Page 1 — Semantic Tags: Screen readers and search engines rely on <nav>, <main>, <article>, and <section> instead of generic <div> soup.',
            ],
            importantQuestions: [
              {
                q: 'Why always pair <label for="..."> with form inputs?',
                a: 'It links the label text programmatically to the input for screen readers and expands the clickable focus area.',
              },
            ],
            mcqs: [
              {
                id: 'cs105-q1',
                question: 'Which HTML element represents the primary content area of a page?',
                options: ['<div class="top">', '<main>', '<aside>', '<span>'],
                correctIndex: 1,
                explanation: 'The <main> landmark identifies the dominant unique content of the document body.',
              },
            ],
          },
          {
            id: 'cs105-l2',
            title: '1.2 Responsive Flexbox & CSS Grid',
            durationMin: 21,
            durationSec: 1260,
            youtubeId: 'kUMe1FH4CHE',
            topics: ['Flex Axis', 'Grid Templates', 'Media Queries'],
            summary:
              'Create multi-column card grids that adapt gracefully from wide desktops to phones.',
            pdfPages: [
              'Page 1 — 1D vs 2D Layout: Use Flexbox for single-row toolbars/navbars and CSS Grid for two-dimensional card dashboards.',
            ],
            importantQuestions: [
              {
                q: 'What does box-sizing: border-box change?',
                a: 'Padding and border are included inside the declared width/height instead of adding onto them.',
              },
            ],
            mcqs: [
              {
                id: 'cs105-q2',
                question: 'Which CSS property creates equal 3-column tracks in CSS Grid?',
                options: [
                  'grid-template-columns: repeat(3, 1fr)',
                  'flex-wrap: 3',
                  'columns: 3px',
                  'display: block',
                ],
                correctIndex: 0,
                explanation: 'repeat(3, 1fr) divides available space into three equal fractional columns.',
              },
            ],
          },
        ],
      },
      {
        id: 'cs105-c2',
        title: 'Chapter 2: JavaScript & Interactivity',
        unlockRequirement: 1,
        lessons: [
          {
            id: 'cs105-l3',
            title: '2.1 DOM Events & Form Validation',
            durationMin: 24,
            durationSec: 1440,
            youtubeId: 'kUMe1FH4CHE',
            topics: ['addEventListener', 'preventDefault', 'State Updates'],
            summary:
              'Listen to user interactions, prevent invalid form submissions, and update UI cleanly.',
            pdfPages: [
              'Page 1 — Event Lifecycle: Use event.preventDefault() on forms to run client-side validation before resetting or saving state.',
            ],
            importantQuestions: [
              {
                q: 'Why prefer textContent over innerHTML for user-supplied strings?',
                a: 'textContent escapes markup automatically and prevents Cross-Site Scripting (XSS) injection.',
              },
            ],
            mcqs: [
              {
                id: 'cs105-q3',
                question: 'Which method stops a form from refreshing the page on submit?',
                options: ['event.stop()', 'event.preventDefault()', 'return null', 'form.halt()'],
                correctIndex: 1,
                explanation: 'event.preventDefault() cancels the browser’s default form navigation behavior.',
              },
            ],
          },
        ],
      },
    ],
  },
  'DES 110': {
    code: 'DES 110',
    category: 'Design',
    difficulty: 'Beginner',
    rating: 4.9,
    reviewCount: 96,
    instructor: {
      name: 'Rhea Kapoor',
      role: 'Product Design Lead',
      bio: 'Focuses on typography, visual hierarchy, and calm high-clarity educational products.',
      officeHours: 'Wed · 7:00 PM IST',
    },
    milestones: [
      'Establish typographic scale and visual hierarchy',
      'Apply 60-30-10 color balance with accessible contrast',
      'Redesign an everyday web product flow',
    ],
    chapters: [
      {
        id: 'des110-c1',
        title: 'Chapter 1: Visual Hierarchy & Typography',
        lessons: [
          {
            id: 'des110-l1',
            title: '1.1 Layout Grids & Whitespace',
            durationMin: 19,
            durationSec: 1140,
            youtubeId: 'c9Wg6Cb_YlU',
            topics: ['Spacing Scale', 'Visual Rhythm', 'Alignment'],
            summary:
              'Use proximity and consistent spacing multiples to make complex screens effortless to scan.',
            pdfPages: [
              'Page 1 — Whitespace is Active Space: Generous outer margins group related elements without needing heavy borders everywhere.',
            ],
            importantQuestions: [
              {
                q: 'How does proximity communicate UI grouping?',
                a: 'Elements closer together are perceived as related; increasing gap separates distinct sections.',
              },
            ],
            mcqs: [
              {
                id: 'des110-q1',
                question: 'What is the minimum recommended WCAG AA contrast ratio for normal body text?',
                options: ['2.0:1', '3.0:1', '4.5:1', '10:1'],
                correctIndex: 2,
                explanation: 'WCAG AA specifies at least 4.5:1 contrast for standard body copy.',
              },
            ],
          },
          {
            id: 'des110-l2',
            title: '1.2 Color Discipline & Component States',
            durationMin: 20,
            durationSec: 1200,
            youtubeId: 'c9Wg6Cb_YlU',
            topics: ['60-30-10 Rule', 'Focus Rings', 'Hover Affordance'],
            summary:
              'Pair calm neutral surfaces with a focused primary accent and explicit interactive states.',
            pdfPages: [
              'Page 1 — State Signaling: Never rely on color alone for errors or success; pair color with clear icons or explanatory text.',
            ],
            importantQuestions: [
              {
                q: 'Why keep accent colors to ~10% of the viewport?',
                a: 'Restraint makes primary buttons and active indicators immediately obvious to learners.',
              },
            ],
            mcqs: [
              {
                id: 'des110-q2',
                question: 'In the 60-30-10 color rule, 60% of the screen should be:',
                options: ['Bright neon accent', 'Dominant neutral canvas', 'Error red', 'Gradient overlays'],
                correctIndex: 1,
                explanation: 'A calm neutral canvas reduces eye fatigue during long study sessions.',
              },
            ],
          },
        ],
      },
    ],
  },
  'BUS 140': {
    code: 'BUS 140',
    category: 'Business',
    difficulty: 'Intermediate',
    rating: 4.7,
    reviewCount: 83,
    instructor: {
      name: 'Kabir Malhotra',
      role: 'Product Strategist',
      bio: 'Former SaaS PM advising student founders on positioning, pricing models, and retention.',
      officeHours: 'Fri · 6:00 PM IST',
    },
    milestones: [
      'Define sharp customer segments and value propositions',
      'Design value-based pricing tiers',
      'Evaluate product-market fit metrics',
    ],
    chapters: [
      {
        id: 'bus140-c1',
        title: 'Chapter 1: Positioning & Pricing Strategy',
        lessons: [
          {
            id: 'bus140-l1',
            title: '1.1 Positioning & Value Propositions',
            durationMin: 20,
            durationSec: 1200,
            youtubeId: 'T6M7jJ8q4A0',
            topics: ['Target Persona', 'Competitive Frame', 'Differentiation'],
            summary:
              'Analyze how category leaders carve out an unmistakable niche before scaling marketing.',
            pdfPages: [
              'Page 1 — Positioning Formula: For [target student] who [struggles with X], [Product] is a [category] that [key benefit].',
            ],
            importantQuestions: [
              {
                q: 'Why is "for everyone" dangerous positioning for a new product?',
                a: 'Broad messaging dilutes relevance and forces startups to compete head-on with entrenched incumbents.',
              },
            ],
            mcqs: [
              {
                id: 'bus140-q1',
                question: 'Value-based pricing sets price primarily according to:',
                options: [
                  'Raw server cost plus 10%',
                  'Perceived customer outcome and willingness to pay',
                  'Random competitor guesswork',
                  'Number of UI buttons',
                ],
                correctIndex: 1,
                explanation: 'Value-based pricing captures a fair share of the measurable benefit delivered to users.',
              },
            ],
          },
          {
            id: 'bus140-l2',
            title: '1.2 Retention Loops & Case Studies',
            durationMin: 23,
            durationSec: 1380,
            youtubeId: 'T6M7jJ8q4A0',
            topics: ['Cohort Retention', 'Activation Metric', 'North Star'],
            summary:
              'Measure Day-7 and Day-30 retention and identify the habit loop that brings learners back.',
            pdfPages: [
              'Page 1 — Retention Beats Acquisition: Fixing leaky onboarding doubles lifetime value faster than doubling ad spend.',
            ],
            importantQuestions: [
              {
                q: 'What is an Activation Milestone?',
                a: 'The earliest moment a new user experiences the core promised value of the product.',
              },
            ],
            mcqs: [
              {
                id: 'bus140-q2',
                question: 'Which metric best tracks whether students keep returning week over week?',
                options: ['Page impressions', 'Cohort retention rate', 'Logo count', 'Button color'],
                correctIndex: 1,
                explanation: 'Cohort retention measures what percentage of users remain active over successive weeks.',
              },
            ],
          },
        ],
      },
    ],
  },
  'DAT 150': {
    code: 'DAT 150',
    category: 'Data Science',
    difficulty: 'Intermediate',
    rating: 4.8,
    reviewCount: 132,
    instructor: {
      name: 'Dr. Ananya Rao',
      role: 'Data Science Educator',
      bio: 'Teaches practical Python, pandas DataFrames, exploratory analysis, and clean storytelling with charts.',
      officeHours: 'Thu · 7:30 PM IST',
    },
    milestones: [
      'Clean missing and duplicate rows in pandas',
      'Aggregate metrics with groupby & pivot tables',
      'Communicate trends clearly with charts',
    ],
    chapters: [
      {
        id: 'dat150-c1',
        title: 'Chapter 1: Python & Pandas Foundations',
        lessons: [
          {
            id: 'dat150-l1',
            title: '1.1 Python Lists, Dicts & DataFrames',
            durationMin: 24,
            durationSec: 1440,
            youtubeId: 'rfscVS0vtbw',
            topics: ['DataFrames', 'Series Indexing', 'CSV Ingestion'],
            summary:
              'Load real CSV datasets into pandas and inspect shapes, dtypes, and summary statistics.',
            pdfPages: [
              'Page 1 — Inspecting Data: Always start with df.head(), df.info(), and df.isna().sum() before modeling or charting.',
            ],
            importantQuestions: [
              {
                q: 'Difference between .loc and .iloc in pandas?',
                a: '.loc selects rows/columns by explicit labels, whereas .iloc selects strictly by integer zero-based positions.',
              },
            ],
            mcqs: [
              {
                id: 'dat150-q1',
                question: 'Which pandas method summarizes missing values per column?',
                options: ['df.isna().sum()', 'df.sort()', 'df.plot()', 'df.join()'],
                correctIndex: 0,
                explanation: 'df.isna().sum() counts True boolean nulls across each column.',
              },
            ],
          },
          {
            id: 'dat150-l2',
            title: '1.2 GroupBy Aggregations & Clean Charts',
            durationMin: 22,
            durationSec: 1320,
            youtubeId: 'rfscVS0vtbw',
            topics: ['Split-Apply-Combine', 'Outlier Detection', 'Chart Selection'],
            summary:
              'Turn raw transaction logs into actionable category breakdowns and trend visuals.',
            pdfPages: [
              'Page 1 — Choosing Charts: Line charts for time trends, bar charts for category comparisons, scatter plots for numeric correlation.',
            ],
            importantQuestions: [
              {
                q: 'When should you prefer median over mean?',
                a: 'When data is skewed by extreme outliers, the median remains representative of a typical observation.',
              },
            ],
            mcqs: [
              {
                id: 'dat150-q2',
                question: 'Which statistic is least sensitive to an extreme outlier?',
                options: ['Mean', 'Median', 'Range', 'Sum'],
                correctIndex: 1,
                explanation: 'The median depends only on the middle rank(s) rather than extreme magnitudes.',
              },
            ],
          },
        ],
      },
    ],
  },
  'BUS 101': {
    code: 'BUS 101',
    category: 'Business',
    difficulty: 'Beginner',
    rating: 4.7,
    reviewCount: 74,
    instructor: {
      name: 'Siddharth Nair',
      role: 'Growth & Brand Mentor',
      bio: 'Helps early-stage student projects launch with zero-waste organic and content distribution.',
      officeHours: 'Sat · 11:00 AM IST',
    },
    milestones: [
      'Craft crisp customer messaging',
      'Select high-leverage organic channels',
      'Measure campaign CAC and conversion funnel',
    ],
    chapters: [
      {
        id: 'bus101-c1',
        title: 'Chapter 1: Channel Strategy & Messaging',
        lessons: [
          {
            id: 'bus101-l1',
            title: '1.1 Audience Messaging & Small-Budget Launch',
            durationMin: 17,
            durationSec: 1020,
            youtubeId: 'Mco8vBAwOmA',
            topics: ['Audience Research', 'Channel Fit', 'Funnel Metrics'],
            summary:
              'Pick two high-intent acquisition channels and write clear copy grounded in real user pain points.',
            pdfPages: [
              'Page 1 — Channel Focus: Small teams win by mastering 1–2 channels deeply rather than spreading thin across six platforms.',
            ],
            importantQuestions: [
              {
                q: 'What is the difference between top-of-funnel reach and conversion?',
                a: 'Reach measures awareness impressions; conversion measures the percentage taking the desired action.',
              },
            ],
            mcqs: [
              {
                id: 'bus101-q1',
                question: 'Why test messaging on a small audience before scaling ads?',
                options: [
                  'To validate resonance without wasting budget',
                  'To hide the product',
                  'To increase bounce rate',
                  'To avoid user feedback',
                ],
                correctIndex: 0,
                explanation: 'Early qualitative and small-batch tests reveal which value proposition converts best.',
              },
            ],
          },
        ],
      },
    ],
  },
};

export const CATEGORIES = ['All', 'Computer Science', 'Design', 'Business', 'Data Science'];
export const DIFFICULTIES = ['All', 'Beginner', 'Intermediate'];

export const RANKS = [
  { name: 'Scholar', minXp: 0 },
  { name: 'Apprentice', minXp: 250 },
  { name: 'Analyst', minXp: 600 },
  { name: 'Master', minXp: 1100 },
  { name: 'Fellow', minXp: 1800 },
];

export const BADGES = [
  {
    id: 'first-lesson',
    title: 'First Step',
    description: 'Complete your first video lesson',
    xpBonus: 50,
    condition: (stats) => stats.completedLessonIds.length >= 1,
  },
  {
    id: 'streak-3',
    title: 'Consistent Learner',
    description: 'Reach a 3-day learning streak',
    xpBonus: 75,
    condition: (stats) => stats.streakDays >= 3,
  },
  {
    id: 'quiz-ace',
    title: 'Quiz Ace',
    description: 'Score 80% or higher on a practice quiz',
    xpBonus: 100,
    condition: (stats) => stats.quizHistory.some((q) => q.total > 0 && q.score / q.total >= 0.8),
  },
  {
    id: 'note-taker',
    title: 'Digital Archivist',
    description: 'Save 2 or more study notes in your notebook',
    xpBonus: 50,
    condition: (stats) => stats.notebookEntries.length >= 2,
  },
  {
    id: 'course-finisher',
    title: 'Course Graduate',
    description: 'Complete 100% of any StudyHub course',
    xpBonus: 200,
    condition: (stats) => stats.completedCoursesCount >= 1,
  },
  {
    id: 'community-helper',
    title: 'Community Voice',
    description: 'Post a doubt, forum thread, or reply',
    xpBonus: 50,
    condition: (stats) => stats.communityContributions >= 1,
  },
];

export const WEEKLY_CHALLENGES = [
  {
    id: 'wc-1',
    title: 'Complete 3 lessons this week',
    target: 3,
    xp: 120,
    type: 'lessons',
  },
  {
    id: 'wc-2',
    title: 'Pass 2 practice quizzes',
    target: 2,
    xp: 100,
    type: 'quizzes',
  },
  {
    id: 'wc-3',
    title: 'Log 45 study minutes',
    target: 45,
    xp: 90,
    type: 'minutes',
  },
];

export const SEED_LEADERBOARD = [
  { name: 'Priya Nair', xp: 1420, streak: 14, rank: 'Master' },
  { name: 'Rohan Kulkarni', xp: 1180, streak: 11, rank: 'Master' },
  { name: 'Aarav Sharma', xp: 890, streak: 8, rank: 'Analyst' },
  { name: 'Meera Joshi', xp: 640, streak: 6, rank: 'Analyst' },
  { name: 'Ishaan Gupta', xp: 340, streak: 4, rank: 'Apprentice' },
];

export const DAILY_CHALLENGE_QUIZ = {
  id: 'daily-challenge',
  title: 'Daily Mixed Sprint Challenge',
  durationSec: 180,
  questions: [
    {
      id: 'dc-1',
      question: 'Which data structure is ideal for implementing a browser Back button?',
      options: ['Queue', 'Stack', 'Hash Set', 'Binary Heap'],
      correctIndex: 1,
      explanation: 'Visited pages follow Last-In, First-Out order, making a Stack ideal.',
    },
    {
      id: 'dc-2',
      question: 'In CSS, what does display: grid allow you to control directly?',
      options: [
        'Only vertical margins',
        'Both rows and columns simultaneously',
        'Database queries',
        'Server ports',
      ],
      correctIndex: 1,
      explanation: 'CSS Grid is a two-dimensional layout system for rows and columns.',
    },
    {
      id: 'dc-3',
      question: 'In pandas, which function loads a comma-separated file into a DataFrame?',
      options: ['pd.open_table()', 'pd.read_csv()', 'pd.fetch_rows()', 'pd.load_df()'],
      correctIndex: 1,
      explanation: 'pandas.read_csv() parses CSV files into structured DataFrames.',
    },
    {
      id: 'dc-4',
      question: 'Which metric directly indicates whether new users keep returning after Week 1?',
      options: ['Cohort Retention', 'Font Size', 'Page Bounce', 'Total Impressions'],
      correctIndex: 0,
      explanation: 'Cohort retention tracks repeat engagement for each signup group over time.',
    },
  ],
};

export const MOCK_TESTS = [
  {
    id: 'mock-cs',
    title: 'CS & Algorithms Mock Test',
    courseCode: 'CS 201',
    durationSec: 300,
    questions: [
      ...COURSE_METADATA['CS 201'].chapters.flatMap((ch) =>
        ch.lessons.flatMap((l) => l.mcqs),
      ),
      ...COURSE_METADATA['CS 105'].chapters.flatMap((ch) =>
        ch.lessons.flatMap((l) => l.mcqs),
      ),
    ],
  },
  {
    id: 'mock-product-data',
    title: 'Design, Strategy & Data Mock Test',
    courseCode: 'DAT 150',
    durationSec: 300,
    questions: [
      ...COURSE_METADATA['DES 110'].chapters.flatMap((ch) =>
        ch.lessons.flatMap((l) => l.mcqs),
      ),
      ...COURSE_METADATA['BUS 140'].chapters.flatMap((ch) =>
        ch.lessons.flatMap((l) => l.mcqs),
      ),
      ...COURSE_METADATA['DAT 150'].chapters.flatMap((ch) =>
        ch.lessons.flatMap((l) => l.mcqs),
      ),
    ],
  },
];

export const INITIAL_ANNOUNCEMENTS = [
  {
    id: 'notif-1',
    title: 'New Mock Test Live: CS & Algorithms',
    body: 'Test your Big-O, Trees, and Graph fundamentals under timed conditions in Practice & Quizzes.',
    time: '2 hours ago',
    read: false,
  },
  {
    id: 'notif-2',
    title: 'Live Doubt Hours: Prof. Arjun Mehta',
    body: 'Bring your CS 201 tree traversal doubts to Thursday 6:00 PM office hours or post in Community.',
    time: 'Yesterday',
    read: false,
  },
  {
    id: 'notif-3',
    title: 'Daily Streak Bonus Active',
    body: 'Complete any lesson or Daily Challenge today to earn +50 bonus XP toward your next Rank.',
    time: '2 days ago',
    read: true,
  },
];

export const INITIAL_FORUM_POSTS = [
  {
    id: 'post-1',
    type: 'doubt',
    courseCode: 'CS 201',
    author: 'Aarav Sharma',
    title: 'When should I choose BFS over DFS for shortest paths?',
    body: 'I understand DFS uses recursion, but why does BFS guarantee the fewest edges on an unweighted graph?',
    timestamp: '3h ago',
    resolved: true,
    upvotes: 14,
    replies: [
      {
        id: 'rep-1',
        author: 'Prof. Arjun Mehta (Instructor)',
        body: 'Because BFS explores all vertices at distance k before touching distance k+1. The first time you reach the target, it is guaranteed to be via the shortest hop count!',
        timestamp: '2h ago',
      },
    ],
  },
  {
    id: 'post-2',
    type: 'discussion',
    courseCode: 'DES 110',
    author: 'Meera Joshi',
    title: 'Share your favorite typography pairing exercise from DES 110',
    body: 'Pairing Georgia serif headings with clean sans-serif body text made my student project feel much calmer and easier to read.',
    timestamp: '1d ago',
    resolved: false,
    upvotes: 9,
    replies: [
      {
        id: 'rep-2',
        author: 'Rhea Kapoor (Instructor)',
        body: 'Great observation! Limiting weights to 400 and 700 keeps hierarchy crisp without visual noise.',
        timestamp: '20h ago',
      },
    ],
  },
];

export function getAllLessonsForCourse(courseCode) {
  const meta = COURSE_METADATA[courseCode];
  if (!meta) return [];
  return meta.chapters.flatMap((chapter) =>
    chapter.lessons.map((lesson) => ({
      ...lesson,
      chapterId: chapter.id,
      chapterTitle: chapter.title,
    })),
  );
}

/**
 * @param {string} courseCode
 * @returns {any}
 */
export function getCourseMeta(courseCode) {
  return COURSE_METADATA[courseCode] || null;
}
