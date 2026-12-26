import { useState } from 'react';

const EMPTY = { prompt: '', topic: '', answer: '' };

// Used for both adding and editing. "initial" is set when editing.
export default function QuestionForm({ initial, onSave, onCancel }) {
  const [values, setValues] = useState(initial || EMPTY);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const change = (event) => setValues({ ...values, [event.target.name]: event.target.value });

  async function submit(event) {
    event.preventDefault();
    if (!values.prompt.trim() || !values.topic.trim()) {
      setError('Question and topic are required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({ prompt: values.prompt, topic: values.topic, answer: values.answer });
      if (!initial) setValues(EMPTY);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card" onSubmit={submit} noValidate>
      <h2>{initial ? 'Edit question' : 'Add a question'}</h2>
      <label>
        Question
        <input name="prompt" value={values.prompt} onChange={change} maxLength={500} />
      </label>
      <label>
        Topic
        <input name="topic" value={values.topic} onChange={change} maxLength={50} />
      </label>
      <label>
        Answer (optional)
        <textarea name="answer" rows="4" value={values.answer} onChange={change} maxLength={5000} />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="row">
        <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        {initial && <button type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
