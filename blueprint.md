# Project Blueprint

## Overview

A web application that runs locally to extract the last frame of a video file using ffmpeg and provides a download link.

## Features

*   **File Upload:** A form to upload a video file.
*   **Frame Extraction:** Uses ffmpeg to get a high-quality image from the last second of the video.
*   **Download:** Allows the user to download the extracted image.

## Implemented Steps

1.  **Update Environment:** Added ffmpeg to the development environment by updating `.idx/dev.nix`.
2.  **Initial UI & API:** Created a basic UI for path input and an API route to handle it.

## Current Plan: Implement File Picker

1.  **Update UI (`src/app/page.tsx`):** Replace the text input with a file input (`<input type="file">`) to allow users to select a video file from their local machine.
2.  **Update API Route (`src/app/api/extract.ts`):** Modify the backend to handle file uploads. The new process will be:
    a. Receive the uploaded video file.
    b. Save the file temporarily on the server.
    c. Execute the `ffmpeg` command on the temporary file.
    d. Make the extracted frame available for download.
    e. Delete the temporary video file after processing.
3.  **Refine Styling:** Polish the UI for a better user experience.