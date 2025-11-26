import React, { useState } from 'react';
import { Upload, Film, Loader2, Play } from 'lucide-react';
import { AspectRatio } from '../types';
import { generateVeoVideo, fileToBase64 } from '../services/geminiService';

const VeoVideoGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.Landscape);
  const [loading, setLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleGenerate = async () => {
    if (!selectedFile) {
      setError('Please select an image to animate.');
      return;
    }

    setLoading(true);
    setError(null);
    setVideoUrl(null);

    try {
      const base64 = await fileToBase64(selectedFile);
      const url = await generateVeoVideo(prompt, base64, aspectRatio);
      setVideoUrl(url);
    } catch (err: any) {
      setError(err.message || 'Failed to generate video.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-xl shadow-2xl border border-gray-100">
      <div className="flex items-center mb-6">
        <Film className="w-8 h-8 text-secondary mr-3" />
        <h3 className="text-2xl font-bold text-primary">Animate with Veo</h3>
      </div>
      
      <p className="text-gray-600 mb-6">
        Upload a photo of a room or design and let our AI bring it to life with motion.
      </p>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Upload Image</label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center hover:bg-gray-50 transition-colors">
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleFileChange} 
              className="w-full h-full opacity-0 absolute cursor-pointer"
            />
            {selectedFile ? (
              <div className="text-center">
                <span className="text-green-600 font-medium">{selectedFile.name}</span>
                <p className="text-xs text-gray-400 mt-1">Click to change</p>
              </div>
            ) : (
              <div className="text-center pointer-events-none">
                <Upload className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                <span className="text-gray-500">Click to upload image</span>
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Prompt (Optional)</label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the movement, e.g., 'Cinematic pan, soft lighting changes'"
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none"
            rows={2}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Aspect Ratio</label>
          <div className="flex space-x-4">
            <button
              onClick={() => setAspectRatio(AspectRatio.Landscape)}
              className={`px-4 py-2 rounded-lg border ${aspectRatio === AspectRatio.Landscape ? 'bg-primary text-white border-primary' : 'bg-white text-gray-600 border-gray-300'}`}
            >
              Landscape (16:9)
            </button>
            <button
              onClick={() => setAspectRatio(AspectRatio.Portrait)}
              className={`px-4 py-2 rounded-lg border ${aspectRatio === AspectRatio.Portrait ? 'bg-primary text-white border-primary' : 'bg-white text-gray-600 border-gray-300'}`}
            >
              Portrait (9:16)
            </button>
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={loading}
          className={`w-full py-3 rounded-lg font-bold text-white flex items-center justify-center ${loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-secondary hover:bg-amber-500 shadow-md'}`}
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Generating Video...
            </>
          ) : (
            <>
              <Play className="w-5 h-5 mr-2" />
              Generate Video
            </>
          )}
        </button>

        {error && (
          <div className="p-4 bg-red-50 text-red-700 rounded-lg border border-red-200">
            {error}
          </div>
        )}

        {videoUrl && (
          <div className="mt-6">
            <h4 className="font-semibold text-gray-800 mb-2">Generated Result:</h4>
            <video 
              controls 
              src={videoUrl} 
              className="w-full rounded-lg shadow-lg"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default VeoVideoGenerator;
