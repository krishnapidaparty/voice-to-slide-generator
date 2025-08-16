"use client";

import { useState, FormEvent, ChangeEvent } from 'react';
import Presentation from './components/Presentation';

interface PresentationData {
  title: string;
  slides: Array<{
    headline: string;
    points: string[];
    notes: string;
  }>;
}

export default function Home() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [presentationData, setPresentationData] = useState<PresentationData | null>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    setSelectedFile(file);
    setErrorMessage('');
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    if (!selectedFile) {
      setErrorMessage('Please select an audio file');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');

    try {
      // Create FormData object and append the selected audio file
      const formData = new FormData();
      formData.append('audio', selectedFile);

      // Make POST request to our API endpoint
      const response = await fetch('/api/generate', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Parse the JSON response and store it in presentation data state
      const data = await response.json();
      setPresentationData(data);
      
    } catch (error) {
      // Catch the error and store an error message in the error state
      console.error('Error processing audio file:', error);
      setErrorMessage(
        error instanceof Error 
          ? `Failed to process audio file: ${error.message}` 
          : 'Failed to process audio file. Please try again.'
      );
    } finally {
      // Set loading to false
      setIsLoading(false);
    }
  };

  // If presentation data exists, show the presentation
  if (presentationData) {
    return (
      <div className="relative">
        <Presentation data={presentationData} />
        <button
          onClick={() => setPresentationData(null)}
          className="absolute top-4 left-4 z-50 bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors shadow-lg flex items-center gap-2"
          title="Back to Upload"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Upload
        </button>
      </div>
    );
  }

  // Otherwise, show the upload form
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-8">
          <h1 className="text-2xl font-bold text-gray-900 text-center mb-8">
            Voice-to-Slide Generator
          </h1>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="audio-file" className="block text-sm font-medium text-gray-700 mb-2">
                Upload Audio File
              </label>
              <input
                id="audio-file"
                type="file"
                accept="audio/mp3,audio/wav,audio/m4a,audio/mpeg,audio/x-wav,audio/x-m4a"
                onChange={handleFileChange}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 border border-gray-300 rounded-md cursor-pointer"
                disabled={isLoading}
              />
              {selectedFile && (
                <p className="mt-2 text-sm text-gray-500">
                  Selected: {selectedFile.name}
                </p>
              )}
            </div>

            {errorMessage && (
              <div className="rounded-md bg-red-50 p-4">
                <p className="text-sm text-red-800">{errorMessage}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={!selectedFile || isLoading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing...
                </div>
              ) : (
                'Generate Slides'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}