import { h, render } from 'preact';
import { useState, useCallback } from 'preact/hooks';
import { parseSRT, stringifySRT, SubtitleEntry } from './srtParser.ts';

function App() {
  const [entries, setEntries] = useState<SubtitleEntry[]>([]);
  const [fileName, setFileName] = useState<string>('');

  const handleFileUpload = useCallback((e: Event) => {
    const target = e.target as HTMLInputElement;
    const file = target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const parsed = parseSRT(content);
      setEntries(parsed);
    };
    reader.readAsText(file);
  }, []);

  const handleTimeChange = useCallback((id: number, field: 'startTime' | 'endTime', value: string) => {
    setEntries((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, [field]: value } : entry
      )
    );
  }, []);

  const handleTextChange = useCallback((id: number, value: string) => {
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

  const handleDeleteEntry = useCallback((id: number) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
  }, []);

  return (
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
            onChange={handleFileUpload}
            style={{ display: 'none' }}
          />
          {fileName && <span class="file-name">{fileName}</span>}
        </div>

        <div class="action-buttons">
          <button onClick={handleAddEntry} class="button">
            ➕ Add Entry
          </button>
          {entries.length > 0 && (
            <button onClick={handleDownload} class="button primary">
              💾 Download SRT
            </button>
          )}
        </div>
      </div>

      <div class="editor">
        {entries.length === 0 ? (
          <div class="empty-state">
            <p>No subtitles loaded. Upload an SRT file to get started.</p>
          </div>
        ) : (
          <div class="entries">
            {entries.map((entry) => (
              <div key={entry.id} class="entry">
                <div class="entry-header">
                  <span class="entry-id">#{entry.id}</span>
                  <button
                    onClick={() => handleDeleteEntry(entry.id)}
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
                      value={entry.startTime}
                      onChange={(e) => handleTimeChange(entry.id, 'startTime', (e.target as HTMLInputElement).value)}
                      placeholder="00:00:00,000"
                    />
                  </div>
                  <div class="timecode-separator">→</div>
                  <div class="timecode-field">
                    <label>End Time</label>
                    <input
                      type="text"
                      value={entry.endTime}
                      onChange={(e) => handleTimeChange(entry.id, 'endTime', (e.target as HTMLInputElement).value)}
                      placeholder="00:00:00,000"
                    />
                  </div>
                </div>
                <div class="text-field">
                  <label>Text</label>
                  <textarea
                    value={entry.text}
                    onChange={(e) => handleTextChange(entry.id, (e.target as HTMLTextAreaElement).value)}
                    rows={3}
                    placeholder="Subtitle text..."
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

if (typeof document !== 'undefined') {
  render(<App />, document.getElementById('app')!);
}

export default App;
