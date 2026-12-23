/**
 * Every user-facing string lives here so another language can be added later
 * without changing components.
 */
export const copy = {
  app: {
    name: 'Thera',
    draftLabel: 'Draft, not yet expert reviewed',
    disclaimer:
      'Thera is self-help practice, not therapy or medical care. If this feels severe or keeps going, please talk to a qualified professional.',
  },
  common: {
    whatBasedOn: "What's this based on?",
  },
  steps: {
    progressLabel: 'Journey progress',
    story: 'Story',
    write: 'Private writing',
    exercise: 'One exercise',
    practice: 'Practice ladder',
    why: 'Why it works',
    stepOf: 'Step {n} of {total}: {label}',
  },
  nav: {
    home: 'Home',
    about: 'About',
    sources: 'Sources',
    surveys: 'Surveys',
    privacy: 'Privacy',
    settings: 'Settings',
    help: 'Help',
    back: 'Back',
    skipToContent: 'Skip to main content',
    close: 'Close',
    footerLabel: 'More links',
  },
  ageGate: {
    title: 'Before we begin',
    intro: 'Thera is made for adults, 18 and older.',
    older: 'I am 18 or older',
    under: 'I am under 18',
    savedNote: 'Your choice is saved only on this device.',
    blockedNote: "This browser can't save. You will see this question again when you reload the page.",
    underTitle: 'Thank you for checking.',
    underBody:
      'Thera is made for adults. If things feel hard right now, please talk to someone you trust or a qualified professional. You can also call the numbers below.',
    underBack: 'Go back',
    helpNote: 'Need to talk to someone now?',
  },
  help: {
    title: 'Need to talk to someone?',
    lead: 'You do not need to sign in. This works offline after the page first loads.',
    service: 'Tele-MANAS (India)',
    free: 'Free',
    hours: '24×7',
    callPrimary: 'Call 14416',
    callSecondary: 'Call 1-800-891-4416',
    primaryNumber: '14416',
    secondaryNumber: '1-800-891-4416',
    numbersHint: 'On a phone, tap a number to call. On a computer, dial it on your phone.',
    emergency: 'If you are in immediate danger, call 112.',
    close: 'Close help',
  },
  home: {
    headline: "You're not alone in going blank",
    sub: "Choose what you're feeling right now. We'll take it one small step at a time.",
    choosePath: 'Choose a path',
    pathsHeading: 'What feels close to you right now?',
    cardAction: 'Open this path',
    reassurance: "There is no sign-up. You can skip any step. Your writing stays on this device.",
  },
  paths: {
    invalidTitle: "We couldn't find that path",
    invalidBody: 'Choose one of the three paths from the home screen.',
    goHome: 'Go to home',
    introTitle: "Here's what will happen",
    screenPlaceholder: 'This screen arrives in the next phase.',
  },
  screens: {
    story: { title: 'Story', crumb: 'Story' },
    write: { title: 'Your space to reflect', crumb: 'Private writing' },
    exercise: { title: 'Exercise', crumb: 'One exercise' },
    practice: { title: 'Small steps, your pace', crumb: 'Practice ladder' },
    why: { title: 'Why it works', crumb: 'Why it works' },
    done: { title: 'Well done', crumb: 'Done' },
    sources: {
      title: 'Sources',
      body: 'Searchable study records and limits. Built in the evidence phase.',
    },
    surveys: {
      title: 'Surveys',
      body: 'Survey charts with their sources and samples. Built in the evidence phase.',
    },
    about: {
      title: 'About Thera',
      body: 'A self-help website for adults 18+. Not therapy or medical care.',
    },
    privacy: {
      title: 'Privacy and limits',
      body: 'What stays on this device, and what this site does not do.',
    },
    settings: {
      title: 'Settings',
      body: 'Sound, captions, reduced motion, and deleting your data.',
    },
    notFound: {
      title: 'Page not found',
      body: "We couldn't find that page. You can go to the home screen or open Help.",
      goHome: 'Go to home',
    },
  },
  footer: {
    note: 'Self-help practice. Not therapy or medical care.',
    draftPrefix: 'Draft:',
  },
  errors: {
    title: 'Something went wrong',
    body: 'This screen did not load. Your saved writing is still on this device.',
    goHome: 'Go to home',
    reload: 'Try again',
    help: 'Open help',
  },
} as const;
