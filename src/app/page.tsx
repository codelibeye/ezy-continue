'use client';

import { useState } from 'react';

export default function HomePage() {
  const [image, setImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    setImage(null);

    const form = event.currentTarget;
    const fileInput = form.elements.namedItem('video') as HTMLInputElement;

    if (!fileInput || !fileInput.files || fileInput.files.length === 0) {
      setError('Please select a video file.');
      setIsLoading(false);
      return;
    }

    const formData = new FormData();
    formData.append('video', fileInput.files[0]);

    try {
      const response = await fetch('/api/extract', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'An unknown error occurred.');
      }

      const data = await response.json();
      // Assuming the API returns the path to the static image
      setImage(data.imagePath);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl mx-auto bg-gray-800 rounded-2xl shadow-2xl p-8">
        <h1 className="text-4xl font-bold text-center mb-2 text-cyan-400">Video Frame Extractor</h1>
        <p className="text-center text-gray-400 mb-8">Upload a video to get the last frame.</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <label htmlFor="video-upload" className="cursor-pointer bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-5 rounded-lg text-center transition-colors duration-300">
            Choose Video File
          </label>
          <input id="video-upload" name="video" type="file" accept="video/*" className="hidden" />
          
          <button 
            type="submit" 
            className="bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-5 rounded-lg disabled:bg-gray-500 transition-colors duration-300"
            disabled={isLoading}
          >
            {isLoading ? 'Extracting...' : 'Extract Last Frame'}
          </button>
        </form>

        {error && <p className="text-red-400 mt-4 text-center">Error: {error}</p>}
        
        {image && (
          <div className="mt-8 text-center">
            <h2 className="text-2xl font-semibold mb-4">Extraction Complete!</h2>
            <img src={image} alt="Extracted Frame" className="max-w-full mx-auto rounded-lg shadow-lg" />
            <a 
              href={image} 
              download 
              className="inline-block mt-4 bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300"
            >
              Download Image
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
