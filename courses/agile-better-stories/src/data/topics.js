export const topics = [
  {
    key: 'creating', name: 'Creating', x: 18, y: 38, colour: '#cb9474',
    title: 'How to write useful user stories',
    description: 'Start with a person and a problem. Use these examples to describe a change in behaviour, test an assumption or find a better way to word a user story.',
  },
  {
    key: 'planning', name: 'Planning', x: 46, y: 22, colour: '#9bb2bd',
    title: 'Planning a release with user stories',
    description: 'Decide who a release should help, map their journey and connect each user story to a goal. Use these examples to choose what belongs in the next milestone.',
  },
  {
    key: 'discussing', name: 'Discussing', x: 76, y: 37, colour: '#92ab88',
    title: 'Discussing user stories with your team',
    description: 'Try a sketch, a rehearsal or a tricky example in your next backlog refinement session. Find where your team disagrees about how a feature should work.',
  },
  {
    key: 'splitting', name: 'Splitting', x: 41, y: 74, colour: '#d0b878',
    title: 'How to split large user stories',
    description: 'Find a smaller user story that someone can use from start to finish. Explore examples that narrow the audience, simplify the output or limit the volume.',
  },
  {
    key: 'delivering', name: 'Delivering', x: 78, y: 79, colour: '#b39ba7',
    title: 'Estimating and delivering user stories',
    description: 'Compare user stories to size the work, plan around team capacity and check whether a release helped. Bring a question from each example to your team.',
  },
];

export const topicHref = key => `/${key}-user-stories/`;
