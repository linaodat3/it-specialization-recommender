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

export function getQuestions() {
  return questions
}

export function getQuizTitle() {
  return 'IT Specialization Recommender'
}

// Calculate the recommended IT specialization
export function getRecommendedSpecialization(answers) {
  const scores = {
    'Computer Science': 0,
    'Data Science': 0,
    'Cybersecurity': 0,
    'Artificial Intelligence': 0
  }

  // Each answer contributes one point to its matching specialization.
  const answerMapping = [
    ['Computer Science', 'Data Science', 'Cybersecurity', 'Computer Science'],
    ['Computer Science', 'Data Science', 'Cybersecurity', 'Computer Science'],
    ['Computer Science', 'Computer Science', 'Artificial Intelligence', 'Computer Science'],
    ['Computer Science', 'Data Science', 'Cybersecurity', 'Computer Science'],
    ['Computer Science', 'Artificial Intelligence', 'Computer Science', 'Computer Science'],
    ['Computer Science', 'Computer Science', 'Cybersecurity', 'Computer Science'],
    ['Computer Science', 'Artificial Intelligence', 'Computer Science', 'Computer Science'],
    ['Computer Science', 'Data Science', 'Cybersecurity', 'Computer Science'],
    ['Computer Science', 'Artificial Intelligence', 'Cybersecurity', 'Computer Science'],
    ['Computer Science', 'Data Science', 'Computer Science', 'Computer Science']
  ]

  answers.forEach((answer, questionIndex) => {
    const questionMapping = answerMapping[questionIndex]

    if (!questionMapping) return

    const answerIndex = questions[questionIndex].answers.indexOf(answer)

    if (answerIndex !== -1) {
      const specialization = questionMapping[answerIndex]
      scores[specialization]++
    }
  })

  return Object.entries(scores)
    .sort((a, b) => b[1] - a[1])[0][0]
}
