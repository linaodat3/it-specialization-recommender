
const specializations = [
  'Computer Science',
  'Data Science',
  'Cybersecurity',
  'Artificial Intelligence',
  'Test Specialization'
]

const questions = [
  {
    question: 'Which type of technology work sounds most interesting to you?',
    answers: [
      'Building websites or applications',
      'Analyzing data and finding patterns',
      'Protecting systems from attacks',
      'Designing systems and understanding how they work'
    ]
  },
  {
    question: 'What would you enjoy doing most?',
    answers: [
      'Designing how an application looks',
      'Discovering insights from data',
      'Finding security weaknesses',
      'Building and managing computer networks'
    ]
  },
  {
    question: 'Which task would you enjoy the most?',
    answers: [
      'Creating interactive web pages',
      'Building the logic behind an application',
      'Training a machine learning model',
      'Testing software to find bugs'
    ]
  },
  {
    question: 'What kind of problem do you prefer solving?',
    answers: [
      'Improving the user experience',
      'Finding patterns in large datasets',
      'Investigating security incidents',
      'Improving software quality'
    ]
  },
  {
    question: 'Which project would you like to build?',
    answers: [
      'An online shopping website',
      'An AI-powered recommendation system',
      'A network monitoring tool',
      'An automated software testing system'
    ]
  },
  {
    question: 'Which activity sounds most appealing?',
    answers: [
      'Designing database structures',
      'Developing mobile applications',
      'Analyzing suspicious cyber activity',
      'Automating repetitive tasks with code'
    ]
  },
  {
    question: 'What would you like to learn more about?',
    answers: [
      'Cloud computing and deployment',
      'Artificial intelligence and machine learning',
      'Software testing and debugging',
      'Computer networks and infrastructure'
    ]
  },
  {
    question: 'How do you prefer to approach a challenge?',
    answers: [
      'Build a solution and improve it step by step',
      'Study data before making a decision',
      'Investigate weaknesses and reduce risks',
      'Design a reliable system from the beginning'
    ]
  },
  {
    question: 'Which result would make you most proud?',
    answers: [
      'A website people enjoy using',
      'A model that makes useful predictions',
      'A system protected against attacks',
      'An application that works reliably'
    ]
  },
  {
    question: 'Which technical activity would you choose?',
    answers: [
      'Working with APIs and databases',
      'Exploring data visualization',
      'Configuring networks and servers',
      'Writing automated tests'
    ]
  }
]

// Each answer has a primary score and may contribute
// a smaller score to a related specialization.
const answerWeights = [
  [
    { 'Computer Science': 3, 'Test Specialization': 1 },
    { 'Data Science': 3, 'Artificial Intelligence': 1 },
    { 'Cybersecurity': 3 },
    { 'Computer Science': 3, 'Cybersecurity': 1 }
  ],
  [
    { 'Computer Science': 2, 'Test Specialization': 2 },
    { 'Data Science': 3 },
    { 'Cybersecurity': 3 },
    { 'Computer Science': 2, 'Cybersecurity': 1 }
  ],
  [
    { 'Computer Science': 3 },
    { 'Computer Science': 3, 'Artificial Intelligence': 1 },
    { 'Artificial Intelligence': 3, 'Data Science': 1 },
    { 'Test Specialization': 3, 'Computer Science': 1 }
  ],
  [
    { 'Computer Science': 2, 'Test Specialization': 2 },
    { 'Data Science': 3 },
    { 'Cybersecurity': 3 },
    { 'Test Specialization': 3 }
  ],
  [
    { 'Computer Science': 3 },
    { 'Artificial Intelligence': 3, 'Data Science': 1 },
    { 'Cybersecurity': 3 },
    { 'Test Specialization': 3, 'Computer Science': 1 }
  ],
  [
    { 'Computer Science': 3, 'Data Science': 1 },
    { 'Computer Science': 3 },
    { 'Cybersecurity': 3 },
    { 'Computer Science': 2, 'Artificial Intelligence': 1 }
  ],
  [
    { 'Computer Science': 2, 'Cybersecurity': 1 },
    { 'Artificial Intelligence': 3, 'Data Science': 1 },
    { 'Test Specialization': 3 },
    { 'Cybersecurity': 2, 'Computer Science': 1 }
  ],
  [
    { 'Computer Science': 2, 'Test Specialization': 1 },
    { 'Data Science': 3 },
    { 'Cybersecurity': 3 },
    { 'Computer Science': 3 }
  ],
  [
    { 'Computer Science': 3, 'Test Specialization': 1 },
    { 'Artificial Intelligence': 3, 'Data Science': 1 },
    { 'Cybersecurity': 3 },
    { 'Test Specialization': 3, 'Computer Science': 1 }
  ],
  [
    { 'Computer Science': 3 },
    { 'Data Science': 3 },
    { 'Cybersecurity': 2, 'Computer Science': 1 },
    { 'Test Specialization': 3 }
  ]
]

export function getQuestions() {
  return questions
}

export function getQuizTitle() {
  return 'IT Specialization Recommender'
}

export function getSpecializationScores(answers) {
  const scores = Object.fromEntries(
    specializations.map(name => [name, 0])
  )

  let answeredCount = 0

  answers.forEach((answer, questionIndex) => {
    const question = questions[questionIndex]
    const mappings = answerWeights[questionIndex]

    if (!question || !mappings || !answer) return

    const answerIndex = question.answers.indexOf(answer)

    if (answerIndex === -1) return

    answeredCount++

    const weights = mappings[answerIndex]

    Object.entries(weights).forEach(([name, points]) => {
      scores[name] += points
    })
  })

  if (answeredCount === 0) {
    return []
  }

  const maximumScore = answeredCount * 3

  return specializations
    .map(name => ({
      name,
      score: scores[name],
      percentage: Math.round(
        (scores[name] / maximumScore) * 100
      )
    }))
    .sort((a, b) => b.percentage - a.percentage)
}

export function getRecommendedSpecialization(answers) {
  const results = getSpecializationScores(answers)

  return results.length > 0 ? results[0].name : ''
}
