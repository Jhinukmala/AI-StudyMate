# AI StudyMate

AI StudyMate is a student-focused web application built with HTML, CSS, JavaScript, Python Flask, and the Google Gemini API.

## Features

- AI study chat
- Study-note summarizer
- Multiple-choice quiz generator
- Beginner-friendly topic explainer
- Loading indicator, input validation, empty-response handling, and friendly error messages
- API key stored on the server in an environment file (never in frontend JavaScript)

## Project structure

```text
ai_studymate/
├── app.py
├── requirements.txt
├── .env.example
├── .gitignore
├── README.md
├── templates/
│   └── index.html
└── static/
    ├── css/
    │   └── style.css
    └── js/
        └── app.js
```

## Run locally in VS Code

1. Install Python 3.10 or newer.
2. Open this project folder in VS Code.
3. Open the VS Code terminal in the project folder.
4. Create a virtual environment:

   **Windows**
   ```powershell
   py -m venv .venv
   .venv\Scripts\activate
   ```

5. Install dependencies:

   ```powershell
   python -m pip install -r requirements.txt
   ```

6. Create a file named `.env` in the same folder as `app.py`. Copy the contents of `.env.example` into it.
7. Create a Gemini API key in Google AI Studio and paste it after `GEMINI_API_KEY=` in `.env`. Do not add quotation marks.
8. Start the Flask server:

   ```powershell
   python app.py
   ```

9. Open `http://127.0.0.1:5000` in your browser.

## How it works

1. A user selects a tool and enters a question or study material.
2. JavaScript validates the input and sends it to Flask at `/api/generate`.
3. Flask validates the request and reads the API key from the server-side `.env` file.
4. The Python Google Gen AI SDK sends the prompt to Gemini.
5. Flask returns the generated text as JSON.
6. JavaScript displays the answer or a useful error message.

## Security notes

- Never put the API key in `static/js/app.js`, HTML, or any other frontend file.
- `.env` is listed in `.gitignore`, so Git should not track it.
- Do not commit or share your `.env` file.
- For a public deployment, set `GEMINI_API_KEY` as a secret environment variable in the hosting provider's dashboard.
- `debug=True` is suitable only for local development. Turn debug mode off for deployment.
- Add authentication, rate limiting, and usage controls before opening the app to the public.

## Error handling

The backend checks for empty prompts, unsupported modes, overly long prompts, missing API credentials, and empty AI output. The frontend shows a loading state, disables the generate button during requests, and displays server/network errors.

## Customization

Change the default model using `GEMINI_MODEL` in `.env`. The model name in this example follows the Google Gen AI SDK documentation; availability can depend on your API project.

## Credits

Built as an educational project to demonstrate full-stack web development and secure AI API integration.
