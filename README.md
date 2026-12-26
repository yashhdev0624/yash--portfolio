# Yash - Intelligence in Motion

This archive contains the source code and assets of the latest deployed version (enlarged transparent hero portrait) of your portfolio.

## Run locally in VS Code

1. Extract the ZIP.
2. Open the Yash_Portfolio folder in VS Code.
3. Install the Live Server extension if needed.
4. Right-click index.html and choose Open with Live Server.

Alternatively, if Python is installed, open a terminal in the folder and run:

    python -m http.server 8000

Then open http://localhost:8000 in your browser.

The website uses JavaScript modules, so use a local HTTP server rather than double-clicking index.html. No Node.js or npm installation is required.

## Files

- index.html: all portfolio sections and page structure.
- styles.css: styling, responsive layout, glassmorphism and animation.
- data.js: personal email, social links, skills, project details, achievements and education.
- app.js: navigation, filters, contact form and profile editing.
- neural.js: interactive 3D neural sphere on Canvas.
- assets/: images, favicon and downloadable student resume draft.

The contact form opens an email draft rather than sending via a server.
Profile editor changes are stored locally in the browser. Change data.js for permanent default content.
The ZIP omits the ChatGPT Sites hosting manifest, which is not required to run on your own computer.

Before publicly hosting the portfolio, review your personal information and verify permissions for reference artwork.
