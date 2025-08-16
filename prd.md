# PRD: Voice-to-Slide Generator

**Author:** Buildathon Team
**Date:** August 16, 2025
**Status:** In-Progress

---

### 1. Overview & Vision

The Voice-to-Slide Generator is a rapid development tool designed to transform a short, spoken audio prompt into a structured, polished HTML presentation. It targets users in time-sensitive environments, like buildathons, who need to create compelling presentations with maximum efficiency. By leveraging AI for transcription and content generation, this tool eliminates the manual overhead of slide creation.

### 2. Product Goals & Objectives

*   **Primary Goal:** To provide the fastest possible path from a spoken idea to a shareable presentation.
*   **Key Objectives:**
    *   Develop a minimal, intuitive UI for audio file uploading.
    *   Create a robust backend pipeline to orchestrate AI services for transcription and slide generation.
    *   Render a clean, navigable HTML slide deck in the browser.
    *   Ensure the entire user flow is seamless and completes within seconds.

### 3. Target Audience

*   **Hackathon/Buildathon Participants:** Teams needing to quickly create a pitch deck.
*   **Students & Professionals:** Individuals needing to rapidly draft presentations from spoken notes or ideas.

### 4. User Stories & Functional Requirements

| ID | User Story | Acceptance Criteria | Priority |
|:---|:---|:---|:---|
| **REQ-001** | As a user, I want to upload an audio file from my device. | The UI must have a clear file input control supporting `.mp3`, `.wav`, `.m4a` formats. | **Must-Have** |
| **REQ-002** | As a user, I want the application to process my audio. | The backend must orchestrate calls to an audio transcription API and then a content generation API. | **Must-Have** |
| **REQ-003** | As a user, I want to see the output as an HTML slide deck. | The generated slide data must be rendered using a presentation library like Reveal.js. | **Must-Have** |
| **REQ-004** | As a user, I want a presentation with ≥ 5 slides and speaker notes. | The AI-generated JSON must contain a title, an array of at least 5 slides, and speaker notes for each. | **Must-Have** |
| **REQ-005** | As a user, I need the application to be deployed and accessible via a URL. | The final build must be deployed on a hosting platform like Replit. | **Must-Have** |

### 5. Scope & Features (MVP)

#### **In-Scope (Must-Haves for the Buildathon):**

*   **Frontend:** A single-page application for file upload and presentation display.
*   **Backend:** An API route to handle file processing and AI orchestration.
*   **Technology:**
    *   Framework: Next.js (App Router)
    *   Styling: Tailwind CSS
    *   File Storage: Supabase Storage
    *   Hosting: Replit
    *   AI APIs: OpenAI Whisper, Google Gemini (or GPT).

#### **Out-of-Scope (Stretch Goals):**

*   In-browser audio recording.
*   PDF export.
*   User accounts or presentation history.
*   Custom styling or themes.

### 6. Success Metrics

*   **Buildathon Success:** A deployed, functional application that takes an audio file as input and produces a multi-slide HTML presentation as output, all within the 5-hour time limit.