import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Header } from '../components/Header';
import { LessonScene } from '../visuals/LessonScene';
import { matchesWords } from '../lib/search';

const lessons = [
  {
    title: 'Exam pressure', path: 'stage', source: 'E4',
    tags: 'deadline exams stress preparation studying overwhelm',
    sceneText: 'Ravi has a test tomorrow. He opens three chapters, sees the clock and closes the book. On a blank page he writes just the first question.',
    read: '“Revise everything” gives Ravi no starting point. A smaller task has a clear end. He can read one question, underline the key word and decide whether to continue.',
    prompt: 'Which task could Ravi finish in a minute?',
    options: ['Master every chapter', 'Open one practice question'],
    answers: ['That goal still covers the entire book. What could fit on one page?', 'One question gives him a clear place to begin. He can stop after reading it.'],
    tryIt: 'Pick one task on your list. Write the first action using a verb like open, read or draw. Try just that action.',
  },
  {
    title: 'Feeling left out', path: 'ask', source: 'E1',
    tags: 'loneliness friends connection social confidence belonging',
    sceneText: 'Mina arrives at a new class. Two people are talking about the assignment. She wants to join them but worries she might interrupt.',
    read: 'Mina can choose a question that leaves room for either answer. She waits for a pause. If they are busy, she can ask someone else or try another time.',
    prompt: 'How might Mina open the conversation?',
    options: ['Mind if I join you?', 'Wait until I know what they think'],
    answers: ['A short invitation gives the other person a choice.', 'She cannot read their minds. She could wait for a pause and ask one question.'],
    tryIt: 'Think of a shared topic, like a book or a class. Say one question aloud in private. You decide whether to use it.',
  },
  {
    title: 'A harsh inner critic', path: 'overthinking', source: 'E6',
    tags: 'self doubt perfectionism mistake criticism comparison confidence',
    sceneText: 'Dev spots a typo after sending his slides. By the time he gets home, “I missed a word” has turned into “I always ruin things.”',
    read: 'The first sentence describes one event. The second judges every presentation Dev has ever given. He can name the thought and return to the one thing he can edit.',
    prompt: 'Which line describes what happened?',
    options: ['I always get things wrong', 'I missed a word on slide two'],
    answers: ['“Always” takes us beyond this particular slide. Try a line that someone could check.', 'That names a specific event. Dev could correct the slide or leave it until tomorrow.'],
    tryIt: 'Choose a small mistake. Describe it in one sentence without “always” or “never”. Read it once and choose whether anything needs doing.',
  },
] as const;

function Lesson({ lesson }: { lesson: typeof lessons[number] }) {
  const [choice, choose] = useState<number>();
  return <article className="overflow-hidden rounded-3xl border border-teal/15 bg-white shadow-soft">
    <LessonScene path={lesson.path}/>
    <div className="p-5">
      <p className="eyebrow text-accent">One minute read</p>
      <h2 className="mt-2 font-heading text-2xl font-bold">{lesson.title}</h2>
      <p className="my-3 leading-relaxed text-neutralink">{lesson.sceneText}</p>
      <details className="border-t border-teal/15">
        <summary className="cursor-pointer py-4 font-bold">Read and try</summary>
        <p className="leading-relaxed text-neutralink">{lesson.read}</p>
        <fieldset className="my-5 space-y-2">
          <legend className="font-bold">{lesson.prompt}</legend>
          {lesson.options.map((option, i) => <button key={option} aria-pressed={choice === i}
            className="block min-h-12 w-full rounded-xl bg-cream px-4 py-3 text-left aria-pressed:bg-teal aria-pressed:text-white"
            onClick={() => choose(i)}>{option}</button>)}
        </fieldset>
        {choice !== undefined && <div className="rounded-xl bg-cream p-4">
          <p role="status">{lesson.answers[choice]}</p>
          <button className="min-h-11 font-bold underline" onClick={() => choose(undefined)}>Try again</button>
        </div>}
        <h3 className="mt-4 font-bold">Your turn</h3>
        <p className="my-2 leading-relaxed">{lesson.tryIt}</p>
        <Link className="inline-flex min-h-11 items-center underline" to={'/sources#'+lesson.source}>Related research and limits</Link>
        <p className="text-sm text-neutralink">This fictional example has not been studied.</p>
      </details>
      <Link className="mt-2 flex min-h-12 items-center justify-center rounded-full bg-teal font-bold text-white" to={'/path/'+lesson.path+'/exercise'}>Try a guided exercise →</Link>
    </div>
  </article>;
}

export function LessonsScreen() {
  const [query, setQuery] = useState('');
  const results = lessons.filter(item => matchesWords(query, item.title, item.tags, item.read, item.sceneText, item.tryIt));
  return <><Header backTo="history" />
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl px-5 py-8">
      <p className="eyebrow text-accent">Read · Reflect · Practise</p>
      <h1 className="my-3 font-display text-5xl">Short lessons</h1>
      <p>Pick a situation, explore a choice and try a small action. You can stop at any time.</p>
      <div className="my-6 flex flex-wrap items-center gap-4">
        <input type="search" aria-label="Search lessons" placeholder="Search exams, friends, self-doubt…" value={query}
          onChange={event => setQuery(event.target.value)} className="min-h-12 w-full max-w-md rounded-2xl border border-teal/30 bg-white px-4"/>
        <Link to="/sources" className="font-bold underline">Search studies</Link>
        <Link to="/surveys" className="font-bold underline">Survey charts</Link>
      </div>
      <p role="status" className="mb-3 text-sm">{results.length ? results.length+' of '+lessons.length+' lessons' : 'No matching lessons.'}</p>
      {query && <button className="mb-4 min-h-11 underline" onClick={() => setQuery('')}>Clear search</button>}
      <div className="grid items-start gap-5 md:grid-cols-2 lg:grid-cols-3">{results.map(item => <Lesson key={item.title} lesson={item}/>)}</div>
    </main></>;
}
