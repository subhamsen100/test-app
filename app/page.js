'use client'

import { useState } from 'react';

export default function Home() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('monochrome, lowres, bad anatomy, worst quality, low quality, blurry');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  // Advanced parameters
  const [width, setWidth] = useState(512);
  const [height, setHeight] = useState(768);
  const [steps, setSteps] = useState(100);
  const [scale, setScale] = useState(1.0);
  const [seed, setSeed] = useState(2023);

  const API_BASE_URL = 'http://192.168.10.100:8000';

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      setError('');
    }
  };

  // const handleGenerate = async () => {
  //   if (!selectedFile) {
  //     setError('Please select an image file');
  //     return;
  //   }
    
  //   if (!prompt.trim()) {
  //     setError('Please enter a prompt');
  //     return;
  //   }

  //   setLoading(true);
  //   setError('');

  //   try {
  //     const formData = new FormData();
  //     formData.append('file', selectedFile);
  //     formData.append('prompt', prompt);
  //     formData.append('negative_prompt', negativePrompt);
  //     formData.append('width', width);
  //     formData.append('height', height);
  //     formData.append('num_inference_steps', steps);
  //     formData.append('s_scale', scale);
  //     formData.append('seed', seed);

  //     const response = await fetch(`${API_BASE_URL}/generate-image`, {
  //       method: 'POST',
  //       body: formData,
  //     });

  //     if (!response.ok) {
  //       const errorData = await response.json();
  //       throw new Error(errorData.detail || 'Failed to generate image');
  //     }

  //     const blob = await response.blob();
  //     const url = window.URL.createObjectURL(blob);
  //     const a = document.createElement('a');
  //     a.style.display = 'none';
  //     a.href = url;
  //     a.download = `generated_image_${Date.now()}.png`;
  //     document.body.appendChild(a);
  //     a.click();
  //     window.URL.revokeObjectURL(url);
  //     document.body.removeChild(a);

  //   } catch (err) {
  //     setError(err.message || 'An error occurred while generating the image');
  //   } finally {
  //     setLoading(false);
  //   }
  // };
  const handleGenerate = async () => {
    if (!selectedFile) {
      setError('Please select an image file');
      return;
    }
    
    if (!prompt.trim()) {
      setError('Please enter a prompt');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('prompt', prompt);
      formData.append('negative_prompt', negativePrompt);
      formData.append('width', width);
      formData.append('height', height);
      formData.append('num_inference_steps', steps);
      formData.append('s_scale', scale);
      formData.append('seed', seed);

      console.log('Sending request to:', `${API_BASE_URL}/generate-image`);
      console.log('Form data prepared with file:', selectedFile.name);

      const response = await fetch(`${API_BASE_URL}/generate-image`, {
        method: 'POST',
        body: formData,
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);

      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.detail || errorMessage;
        } catch (e) {
          // If we can't parse JSON, use the status text
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      console.log('Response OK, converting to blob...');
      const blob = await response.blob();
      console.log('Blob created, size:', blob.size);
      
      if (blob.size === 0) {
        throw new Error('Received empty image data');
      }

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `generated_image_${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      console.log('Download triggered successfully');

    } catch (err) {
      console.error('Full error object:', err);
      console.error('Error message:', err.message);
      console.error('Error stack:', err.stack);
      setError(err.message || 'An error occurred while generating the image');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSelectedFile(null);
    setPrompt('');
    setError('');
    if (typeof document !== 'undefined') {
      const fileInput = document.getElementById('fileInput');
      if (fileInput) fileInput.value = '';
    }
  };

  return (
    <main className="app">
      <div className="container">
        <div className="title">
          <h1>AI Face Generator</h1>
          <p>Transform your portrait with AI-powered image generation</p>
        </div>
        
        {error && (
          <div className="error">
            {error}
          </div>
        )}

        <div className="form">
          <div className="form-group">
            <label>Face Image</label>
            <input
              id="fileInput"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="file-input"
            />
            {selectedFile && (
              <div className="file-info">
                {selectedFile.name}
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Prompt</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe The Scene.........."
              className="textarea"
              rows={3}
            />
          </div>

          <div className="form-group">
            <label>Negative Prompt</label>
            <textarea
              value={negativePrompt}
              onChange={(e) => setNegativePrompt(e.target.value)}
              className="textarea"
              rows={2}
            />
          </div>

          <div className="advanced-section">
            <button 
              type="button" 
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="toggle-btn"
            >
              {showAdvanced ? '↑' : '↓'} Advanced Options
            </button>
          </div>

          {showAdvanced && (
            <div className="advanced-options">
              <div className="form-row">
                <div className="form-group">
                  <label>Width</label>
                  <input
                    type="number"
                    value={width}
                    onChange={(e) => setWidth(parseInt(e.target.value))}
                    className="input"
                  />
                </div>
                <div className="form-group">
                  <label>Height</label>
                  <input
                    type="number"
                    value={height}
                    onChange={(e) => setHeight(parseInt(e.target.value))}
                    className="input"
                  />
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Steps</label>
                  <input
                    type="number"
                    value={steps}
                    onChange={(e) => setSteps(parseInt(e.target.value))}
                    className="input"
                  />
                </div>
                <div className="form-group">
                  <label>Scale</label>
                  <input
                    type="number"
                    step="0.1"
                    value={scale}
                    onChange={(e) => setScale(parseFloat(e.target.value))}
                    className="input"
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label>Seed</label>
                <input
                  type="number"
                  value={seed}
                  onChange={(e) => setSeed(parseInt(e.target.value))}
                  className="input"
                />
              </div>
            </div>
          )}

          <div className="buttons">
            <button
              onClick={handleGenerate}
              disabled={loading || !selectedFile || !prompt.trim()}
              className={`btn btn-primary ${loading ? 'loading' : ''}`}
            >
              {loading ? 'Generating' : 'Generate & Download'}
            </button>
            
            <button
              onClick={resetForm}
              className="btn btn-secondary"
              type="button"
            >
              Reset
            </button>
          </div>
        </div>

        <div className="description">
          Upload a portrait and describe the style you want to create
        </div>
      </div>
    </main>
  );
}
