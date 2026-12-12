// The build and client-side lesson navigation use the same URLs and metadata.
// Lesson one doubles as the course introduction at the existing home URL.
function coursePage(course, lesson, index) {
  const path = index === 0 ? '/' : `/learn/${lesson.id}/`;
  const url = new URL(path, course.url).href;
  const parent = {
    '@type': 'Course', '@id': course.url + '#course',
    name: course.heading, url: course.url,
    provider: { '@type': 'Organization', name: 'Bitshield', url: 'https://courses.bitshield.dev/' },
  };
  const description = index === 0 ? course.description : lesson.summary;
  return {
    path, url, description,
    title: index === 0 ? course.title : `${lesson.title} · ${course.name}`,
    schema: {
      '@context': 'https://schema.org',
      ...(index === 0 ? parent : {
        '@type': 'LearningResource', name: lesson.title, url,
        learningResourceType: 'Lesson', position: index + 1,
        timeRequired: `PT${lesson.minutes}M`, isPartOf: parent,
      }),
      inLanguage: 'en', isAccessibleForFree: true, description,
    },
  };
}

if (typeof module !== 'undefined') module.exports = coursePage;
