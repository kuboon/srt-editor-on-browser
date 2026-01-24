import { render } from 'preact';
import { useState, useCallback } from 'preact/hooks';
import { SubRipText } from '@leawind/srt-parser';

// Helper function to convert milliseconds to SRT time format (HH:MM:SS,mmm)
function msToSrtTime(ms: number): string {
  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const milliseconds = ms % 1000;
  
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')},${String(milliseconds).padStart(3, '0')}`;
}

// Helper function to convert SRT time format to milliseconds
function srtTimeToMs(time: string): number {
  const match = time.match(/(\d{2}):(\d{2}):(\d{2}),(\d{3})/);
  if (!match) return 0;
  
  const [, hours, minutes, seconds, milliseconds] = match;
  return parseInt(hours, 10) * 3600000 + 
         parseInt(minutes, 10) * 60000 + 
         parseInt(seconds, 10) * 1000 + 
         parseInt(milliseconds, 10);
}

interface SubtitleEntry {
  id: number;
  startTime: string;
  endTime: string;
  text: string;
}

function App() {
  const [entries, setEntries] = useState<SubtitleEntry[]>([]);
  const [fileName, setFileName] = useState('');

  const handleFileUpload = useCallback((e: Event) => {
    const target = e.target as HTMLInputElement;
    const file = target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      try {
        const srt = SubRipText.fromText(content);
        const parsed = srt.nodes.map(node => ({
          id: node.id,
          startTime: msToSrtTime(node.appear),
          endTime: msToSrtTime(node.disappear),
          text: node.subtitle
        }));
        setEntries(parsed);
      } catch (error) {
        console.error('Failed to parse SRT:', error);
        alert('Failed to parse SRT file. Please check the file format.');
      }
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
    // Create a SubRipText instance from current entries
    const srt = new SubRipText();
    entries.forEach(entry => {
      // Use dynamic import for SrtNode if needed, or construct nodes properly
      srt.nodes.push({
        id: entry.id,
        appear: srtTimeToMs(entry.startTime),
        disappear: srtTimeToMs(entry.endTime),
        subtitle: entry.text,
        toString() {
          return `${this.id}\n${msToSrtTime(this.appear)} --> ${msToSrtTime(this.disappear)}\n${this.subtitle}\n`;
        }
      } as any);
    });
    
    const content = srt.toString();
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName || 'subtitles.srt';
    a.click();
    URL.revokeObjectURL(url);
  }, [entries, fileName]);

  const handleAddEntry = useCallback(() => {
    const newId = entries.length > 0 ? entries.reduce((max, e) => Math.max(max, e.id), 0) + 1 : 1;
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
  render(<App />, document.getElementById('app'));
}

export default App;
