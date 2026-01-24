# srt-editor-on-browser

A browser-based SRT (SubRip) subtitle editor built with Deno 2, TypeScript, and Preact.

![SRT Editor Interface](https://github.com/user-attachments/assets/546f13ed-d1c3-4ac7-93e2-0e8c23bd803a)

## Features

- 📁 Upload SRT subtitle files
- ✏️ Edit timestamps and subtitle text
- ➕ Add new subtitle entries
- 🗑️ Delete subtitle entries
- 💾 Download edited SRT files
- 🎨 Modern, responsive UI

## Development

### Prerequisites

- [Deno 2.x](https://deno.land/)

### Getting Started

1. Clone the repository:
```bash
git clone https://github.com/kuboon/srt-editor-on-browser.git
cd srt-editor-on-browser
```

2. Run the development server:
```bash
deno task dev
```

3. Open your browser to http://localhost:8000/

### Build for Production

Build the application for deployment:

```bash
deno task bundle
```

The output will be in the `dist/` directory.

## Deployment

This project is configured to automatically deploy to GitHub Pages when changes are pushed to the `main` branch.

## Usage

1. Click "Upload SRT File" to load a subtitle file
2. Edit timestamps and text as needed
3. Add new entries with the "Add Entry" button
4. Delete unwanted entries with the 🗑️ button
5. Click "Download SRT" to save your changes

## Project Structure

```
.
├── src/
│   ├── app.tsx          # Main Preact application
│   ├── srtParser.ts     # SRT parsing and serialization
│   ├── bundle.ts        # Build script
│   └── dev.ts           # Development server
├── index.html           # HTML template
├── deno.json            # Deno configuration
└── .github/
    └── workflows/
        └── deploy.yml   # GitHub Actions workflow
```

## License

MIT