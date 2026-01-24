import { render } from 'preact';
import { useState, useCallback } from 'preact/hooks';
import { SubRipText, SrtNode } from '@leawind/srt-parser';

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

interface SubtitleEntryProps {
  entry: SrtNode;
  onTimeChange: (id: number, field: 'appear' | 'disappear', value: string) => void;
  onTextChange: (id: number, value: string) => void;
  onDelete: (id: number) => void;
}

function SubtitleEntry({ entry, onTimeChange, onTextChange, onDelete }: SubtitleEntryProps) {
  return (
    <div class="entry">
      <div class="entry-header">
        <span class="entry-id">#{entry.id}</span>
        <button
          onClick={() => onDelete(entry.id)}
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
            value={msToSrtTime(entry.appear)}
            onChange={(e) => onTimeChange(entry.id, 'appear', (e.target as HTMLInputElement).value)}
            placeholder="00:00:00,000"
          />
        </div>
        <div class="timecode-separator">→</div>
        <div class="timecode-field">
          <label>End Time</label>
          <input
            type="text"
            value={msToSrtTime(entry.disappear)}
            onChange={(e) => onTimeChange(entry.id, 'disappear', (e.target as HTMLInputElement).value)}
            placeholder="00:00:00,000"
          />
        </div>
      </div>
      <div class="text-field">
        <label>Text</label>
        <textarea
          value={entry.subtitle}
          onChange={(e) => onTextChange(entry.id, (e.target as HTMLTextAreaElement).value)}
          rows={3}
          placeholder="Subtitle text..."
        />
      </div>
    </div>
  );
}

function App() {
  const [entries, setEntries] = useState<SrtNode[]>([]);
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
        setEntries(srt.nodes);
      } catch (error) {
        console.error('Failed to parse SRT:', error);
        alert('Failed to parse SRT file. Please check the file format.');
      }
    };
    reader.readAsText(file);
  }, []);

  const handleTimeChange = useCallback((id: number, field: 'appear' | 'disappear', value: string) => {
    setEntries((prev) =>
      prev.map((entry) => {
        if (entry.id === id) {
          entry[field] = srtTimeToMs(value);
        }
        return entry;
      })
    );
  }, []);

  const handleTextChange = useCallback((id: number, value: string) => {
    setEntries((prev) =>
      prev.map((entry) => {
        if (entry.id === id) {
          entry.subtitle = value;
        }
        return entry;
      })
    );
  }, []);

  const handleDownload = useCallback(() => {
    const srt = new SubRipText();
    srt.nodes.push(...entries);
    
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
      new SrtNode(newId, 0, 0, '')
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
              <SubtitleEntry
                key={entry.id}
                entry={entry}
                onTimeChange={handleTimeChange}
                onTextChange={handleTextChange}
                onDelete={handleDeleteEntry}
              />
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
