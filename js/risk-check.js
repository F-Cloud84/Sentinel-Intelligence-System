/**
 * Risk check tab. Fetches the question list from /api/assess, sends answers for a
 * deterministic score, and optionally asks /api/explain for an AI explanation.
 * Everything from the server is written with textContent, never innerHTML.
 */

const riskQuestions = document.getElementById('risk-questions');
const riskError = document.getElementById('risk-error');
const riskResult = document.getElementById('risk-result');
const riskScoreBtn = document.getElementById('risk-score');
const riskExplainCard = document.getElementById('risk-explain-card');
const riskConsent = document.getElementById('risk-consent');
const riskExplainBtn = document.getElementById('risk-explain');
const riskExplanation = document.getElementById('risk-explanation');

let lastAnswers = null;
let lastAssessment = null;

const ANSWER_LABELS = { yes: 'Yes', no: 'No', unknown: 'Not sure' };

function showRiskError(message) {
  riskError.textContent = message;
  riskError.hidden = !message;
}

/** Build one question per signal, each with Yes / No / Not sure. */
async function loadRiskQuestions() {
  try {
    const res = await fetch('/api/assess');
    if (!res.ok) throw new Error('questions unavailable');
    const data = await res.json();
    riskQuestions.replaceChildren();
    Object.entries(data.signals).forEach(([key, label]) => {
      const group = document.createElement('fieldset');
      group.className = 'risk-question';
      const legend = document.createElement('legend');
      legend.textContent = label;
      group.append(legend);
      ['yes', 'no', 'unknown'].forEach((value) => {
        const wrap = document.createElement('label');
        wrap.className = 'risk-option';
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = key;
        input.value = value;
        input.checked = value === 'unknown';
        wrap.append(input, document.createTextNode(` ${ANSWER_LABELS[value]}`));
        group.append(wrap);
      });
      riskQuestions.append(group);
    });
  } catch {
    riskQuestions.textContent = 'The questions could not be loaded. Please refresh the page.';
  }
}

function collectRiskAnswers() {
  return Object.fromEntries(new FormData(document.getElementById('risk-form')));
}

function clearExplanation() {
  riskExplainCard.hidden = true;
  riskExplanation.hidden = true;
  riskExplanation.replaceChildren();
  riskConsent.checked = false;
  riskExplainBtn.className = 'disabled';
}

/** Show the score, level, confidence and one line per finding. */
function renderRiskResult(r) {
  riskResult.replaceChildren();
  const heading = document.createElement('div');
  heading.className = 'card-title';
  heading.textContent = `Score ${r.score} / 100 · ${r.level} risk`;
  const meta = document.createElement('div');
  meta.className = 'risk-meta';
  meta.textContent = `Confidence: ${r.confidence} (${r.answered} of ${r.total} questions answered). Rules-based, not a verified assessment.`;
  riskResult.append(heading, meta);

  if (r.findings.length === 0) {
    const none = document.createElement('p');
    none.textContent = 'No risky answers were given. Keep answering honestly, and re-check after any change.';
    riskResult.append(none);
  } else {
    const list = document.createElement('ul');
    list.className = 'risk-findings';
    r.findings.forEach((f) => {
      const li = document.createElement('li');
      const title = document.createElement('strong');
      title.textContent = `${f.title} (${f.severity})`;
      const why = document.createElement('span');
      why.textContent = f.rationale;
      li.append(title, document.createElement('br'), why);
      list.append(li);
    });
    riskResult.append(list);
  }
  riskResult.hidden = false;
}

async function scoreRiskAnswers() {
  showRiskError('');
  riskScoreBtn.disabled = true;
  try {
    const answers = collectRiskAnswers();
    const res = await fetch('/api/assess', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'scoring failed');
    lastAnswers = answers;
    lastAssessment = data;
    renderRiskResult(data);
    riskExplainCard.hidden = false;
    riskExplanation.hidden = true;
    riskConsent.checked = false;
    riskExplainBtn.className = 'disabled';
  } catch (err) {
    showRiskError(`Scoring failed: ${err.message}`);
  } finally {
    riskScoreBtn.disabled = false;
  }
}

async function explainRiskAnswers() {
  if (!lastAnswers || !riskConsent.checked) return;
  riskExplainBtn.disabled = true;
  riskExplainBtn.textContent = 'Asking the AI…';
  try {
    const res = await fetch('/api/explain', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers: lastAnswers, consent: true }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'explanation failed');
    renderRiskExplanation(data.explanation);
  } catch (err) {
    showRiskError(`Explanation failed: ${err.message}`);
  } finally {
    riskExplainBtn.disabled = false;
    riskExplainBtn.textContent = 'Explain these findings with AI';
  }
}

function renderRiskExplanation(e) {
  riskExplanation.replaceChildren();
  const summary = document.createElement('p');
  summary.textContent = e.summary;
  riskExplanation.append(summary);
  if (e.actions.length) {
    const list = document.createElement('ul');
    list.className = 'risk-findings';
    e.actions.forEach((a) => {
      const li = document.createElement('li');
      const title = document.createElement('strong');
      title.textContent = a.title;
      li.append(title, document.createElement('br'), document.createTextNode(a.detail));
      list.append(li);
    });
    riskExplanation.append(list);
  }
  const note = document.createElement('div');
  note.className = 'risk-meta';
  note.textContent = 'AI-generated explanation of the rules-based score. The AI did not set the score.';
  riskExplanation.append(note);
  riskExplanation.hidden = false;
}

document.getElementById('risk-form').addEventListener('change', (event) => {
  if (event.target.type === 'radio') clearExplanation();
});
riskScoreBtn.addEventListener('click', scoreRiskAnswers);
riskConsent.addEventListener('change', () => {
  riskExplainBtn.className = riskConsent.checked && lastAnswers ? 'ready' : 'disabled';
});
riskExplainBtn.addEventListener('click', explainRiskAnswers);

loadRiskQuestions();
