import { useState, useCallback } from 'preact/hooks';
import { html } from 'htm/preact';
import { parseSRT, stringifySRT } from './srtParser.ts';

function App() {
  const [entries, setEntries] = useState([]);
  const [fileName, setFileName] = useState('');

  const handleFileUpload = useCallback((e) => {
    const target = e.target;
    const file = target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      const parsed = parseSRT(content);
      setEntries(parsed);
    };
    reader.readAsText(file);
  }, []);

  const handleTimeChange = useCallback((id, field, value) => {
    setEntries((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, [field]: value } : entry
      )
    );
  }, []);

  const handleTextChange = useCallback((id, value) => {
    setEntries((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, text: value } : entry
      )
    );
  }, []);

  const handleDownload = useCallback(() => {
    const content = stringifySRT(entries);
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName || 'subtitles.srt';
    a.click();
    URL.revokeObjectURL(url);
  }, [entries, fileName]);

  const handleAddEntry = useCallback(() => {
    const newId = entries.length > 0 ? Math.max(...entries.map(e => e.id)) + 1 : 1;
    setEntries((prev) => [
      ...prev,
      { id: newId, startTime: '00:00:00,000', endTime: '00:00:00,000', text: '' }
    ]);
  }, [entries]);

  const handleDeleteEntry = useCallback((id) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
  }, []);

  return html`
    <div class="container">
      <header>
        <h1>SRT Editor</h1>
      </header>

      <div class="controls">
        <div class="upload-section">
          <label for="file-upload" class="button">
            📁 Upload SRT File
          </label>
          <input
            id="file-upload"
            type="file"
            accept=".srt"
            onChange=${handleFileUpload}
            style=${{ display: 'none' }}
          />
          ${fileName && html`<span class="file-name">${fileName}</span>`}
        </div>

        <div class="action-buttons">
          <button onClick=${handleAddEntry} class="button">
            ➕ Add Entry
          </button>
          ${entries.length > 0 && html`
            <button onClick=${handleDownload} class="button primary">
              💾 Download SRT
            </button>
          `}
        </div>
      </div>

      <div class="editor">
        ${entries.length === 0 ? html`
          <div class="empty-state">
            <p>No subtitles loaded. Upload an SRT file to get started.</p>
          </div>
        ` : html`
          <div class="entries">
            ${entries.map((entry) => html`
              <div key=${entry.id} class="entry">
                <div class="entry-header">
                  <span class="entry-id">#${entry.id}</span>
                  <button
                    onClick=${() => handleDeleteEntry(entry.id)}
                    class="delete-button"
                    title="Delete entry"
                  >
                    🗑️
                  </button>
                </div>
                <div class="timecodes">
                  <div class="timecode-field">
                    <label>Start Time</label>
                    <input
                      type="text"
                      value=${entry.startTime}
                      onChange=${(e) => handleTimeChange(entry.id, 'startTime', e.target.value)}
                      placeholder="00:00:00,000"
                    />
                  </div>
                  <div class="timecode-separator">→</div>
                  <div class="timecode-field">
                    <label>End Time</label>
                    <input
                      type="text"
                      value=${entry.endTime}
                      onChange=${(e) => handleTimeChange(entry.id, 'endTime', e.target.value)}
                      placeholder="00:00:00,000"
                    />
                  </div>
                </div>
                <div class="text-field">
                  <label>Text</label>
                  <textarea
                    value=${entry.text}
                    onChange=${(e) => handleTextChange(entry.id, e.target.value)}
                    rows=${3}
                    placeholder="Subtitle text..."
                  />
                </div>
              </div>
            `)}
          </div>
        `}
      </div>
    </div>
  `;
}

if (typeof document !== 'undefined') {
  const { render } = await import('preact');
  render(App(), document.getElementById('app'));
}

export default App;
