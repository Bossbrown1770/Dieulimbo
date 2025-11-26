import React, { useState } from 'react';
import { Image as ImageIcon, Sparkles, Loader2, Download, Lightbulb } from 'lucide-react';
import { ImageResolution } from '../types';
import { generateProImage } from '../services/geminiService';

const samplePrompts = [
  "Modern luxury bathroom with white marble tiling and gold fixtures",
  "Rustic kitchen with subway tile backsplash and wooden countertops",
  "Industrial loft living room with concrete floors and exposed pipes",
  "Spa-like bathroom with mosaic blue tiles and a rain shower",
  "Contemporary hallway with geometric floor tile pattern",
  "Elegant powder room with floral wallpaper and brass mirror",
  "Minimalist bedroom with hardwood floors and soft lighting",
  "Outdoor patio design with terracotta paving and lush plants",
  "Walk-in shower with floor-to-ceiling slate tiles and a linear drain",
  "Classic kitchen with herringbone wood floor and shaker cabinets",
  "Commercial office lobby with polished porcelain large-format tiles",
  "Vintage bathroom with clawfoot tub and checkerboard floor tiles",
  "Exposed copper plumbing pipes created into a shelving unit",
  "Modern kitchen island with waterfall quartz edge and pendant lights",
  "Scandinavian living room with light wood accents and neutral textiles",
  "Art deco bathroom with black and gold geometric tiling",
  "Laundry room with patterned encaustic cement floor tiles",
  "Double vanity bathroom sink with wall-mounted faucets and backlit mirrors",
  "Sunroom with Spanish-style saltillo tile flooring and rattan furniture",
  "Basement renovation with luxury vinyl plank flooring and recessed lighting"
];

const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [resolution, setResolution] = useState<ImageResolution>(ImageResolution.Res1K);
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Please enter a description for the image.');
      return;
    }

    setLoading(true);
    setError(null);
    setImageUrl(null);

    try {
      const url = await generateProImage(prompt, resolution);
      setImageUrl(url);
    } catch (err: any) {
      setError(err.message || 'Failed to generate image.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePromptSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value) {
      setPrompt(value);
      e.target.value = ""; // Reset selection
    }
  };

  return (
    <div className="bg-white p-8 rounded-xl shadow-2xl border border-gray-100">
      <div className="flex items-center mb-6">
        <Sparkles className="w-8 h-8 text-secondary mr-3" />
        <h3 className="text-2xl font-bold text-primary">Design with Nano Banana Pro</h3>
      </div>
      
      <p className="text-gray-600 mb-6">
        Describe your dream interior, tile pattern, or bathroom setup and generate high-quality visualizations.
      </p>

      <div className="space-y-6">
        <div>
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-2 gap-2">
            <label className="block text-sm font-medium text-gray-700">Description Prompt</label>
            <div className="relative">
              <select 
                onChange={handlePromptSelect}
                className="block w-full sm:w-auto text-xs bg-blue-50 border border-blue-100 text-blue-800 rounded-md py-1.5 pl-3 pr-8 leading-tight focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 cursor-pointer appearance-none hover:bg-blue-100 transition-colors"
                defaultValue=""
              >
                <option value="" disabled>✨ Try a sample prompt</option>
                {samplePrompts.map((p, index) => (
                  <option key={index} value={p}>{p.substring(0, 40)}...</option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-blue-700">
                <Lightbulb className="h-3 w-3" />
              </div>
            </div>
          </div>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="A modern luxury bathroom with marble tiling, gold fixtures, and soft ambient lighting..."
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none transition-all"
            rows={3}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Resolution</label>
          <div className="flex space-x-4">
            {[ImageResolution.Res1K, ImageResolution.Res2K, ImageResolution.Res4K].map((res) => (
              <button
                key={res}
                onClick={() => setResolution(res)}
                className={`px-4 py-2 rounded-lg border ${resolution === res ? 'bg-primary text-white border-primary' : 'bg-white text-gray-600 border-gray-300'}`}
              >
                {res}
              </button>
            ))}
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
              Generating Concept...
            </>
          ) : (
            <>
              <ImageIcon className="w-5 h-5 mr-2" />
              Generate Image
            </>
          )}
        </button>

        {error && (
          <div className="p-4 bg-red-50 text-red-700 rounded-lg border border-red-200">
            {error}
          </div>
        )}

        {imageUrl && (
          <div className="mt-6 animate-fade-in">
            <h4 className="font-semibold text-gray-800 mb-2">Generated Concept:</h4>
            <div className="relative group">
              <img 
                src={imageUrl} 
                alt="Generated Decor Concept" 
                className="w-full rounded-lg shadow-lg"
              />
              <a 
                href={imageUrl} 
                download="dieulimbo-concept.png"
                className="absolute top-2 right-2 bg-white/90 p-2 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white text-primary"
                title="Download Image"
              >
                <Download className="w-5 h-5" />
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageGenerator;