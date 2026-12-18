import { useState } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, Sparkles } from 'lucide-react';
import { useLocale } from '../i18n/context';
import { track } from '../lib/analytics';
import { packageKeys, type PackageKey } from '../content/pricing-keys';

const level: Record<string, number> = { s: 0, m: 1, l: 2, xl: 3 };

/**
 * Deterministic, client-only suggestion: the highest tier any answer points to wins
 * (a group of 10+ legal entities is Corporate even when other answers are small).
 * It is indicative only – the page says so – and never shows a price.
 */
export function recommendPackage(answers: Record<string, string>): PackageKey {
  const max = Math.max(...Object.values(answers).map(a => level[a] ?? 0));
  return packageKeys[Math.min(max, packageKeys.length - 1)];
}

export function PackageQuiz() {
  const { c, path } = useLocale();
  const q = c.pricing.quiz;
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const done = q.questions.every(x => answers[x.id]);
  const rec = done ? recommendPackage(answers) : undefined;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]" data-testid="pricing-quiz">
      <div className="space-y-5">
        {q.questions.map((x, i) => (
          <fieldset key={x.id} className="rounded-2xl bg-canvas p-5 ring-1 ring-slate-200">
            <legend className="sr-only">{x.q}</legend>
            <p className="font-display text-[16px] font-bold text-ink" aria-hidden="true"><span className="mr-2 text-brand">{i + 1}.</span>{x.q}</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {x.options.map(([val, label]) => {
                const on = answers[x.id] === val;
                return (
                  <label key={val} className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-[14.5px] ring-1 transition-colors ${on ? 'bg-brand-50 font-semibold text-ink ring-brand' : 'text-ink-muted ring-slate-200 hover:ring-slate-300'}`}>
                    <input type="radio" name={`quiz-${x.id}`} value={val} checked={on} onChange={() => setAnswers(a => ({ ...a, [x.id]: val }))} className="h-4 w-4 accent-[#0B3D91]" />
                    {label}
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>
      <div className="lg:sticky lg:top-28 lg:self-start">
        <div className="rounded-2xl bg-navy p-6 text-white" aria-live="polite" data-testid="quiz-result">
          <Sparkles className="h-6 w-6 text-accent" aria-hidden="true" />
          {rec ? (
            <>
              <p className="mt-3 text-[14px] font-semibold uppercase tracking-wider text-white/70">{q.result}</p>
              <p className="mt-1 font-display text-3xl font-extrabold" data-testid="quiz-package">{c.pricing.packages[rec].name}</p>
              <p className="mt-2 text-[14.5px] leading-relaxed text-white/80">{c.pricing.packages[rec].audience}</p>
              <Link to={`${path('quote')}?package=${rec}`} onClick={() => track('click_quote', { package: rec, placement: 'pricing_quiz' })}
                className="mt-5 inline-flex h-11 items-center rounded-lg bg-accent px-5 text-[15px] font-semibold text-navy hover:bg-accent-600">{q.cta}</Link>
              <button type="button" onClick={() => setAnswers({})} className="ml-3 inline-flex h-11 items-center gap-1.5 text-[14px] font-semibold text-white/80 hover:text-white">
                <RotateCcw className="h-4 w-4" aria-hidden="true" />{q.reset}
              </button>
              <p className="mt-4 text-[13px] leading-relaxed text-white/65">{q.resultNote}</p>
            </>
          ) : <p className="mt-3 text-[15px] text-white/80">{q.pending}</p>}
        </div>
      </div>
    </div>
  );
}
