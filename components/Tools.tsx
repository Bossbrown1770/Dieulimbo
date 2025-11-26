import React from 'react';
import ImageGenerator from './ImageGenerator';
import VeoVideoGenerator from './VeoVideoGenerator';

const Tools: React.FC = () => {
  return (
    <div className="bg-gray-100 min-h-screen py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="text-secondary font-bold tracking-widest uppercase text-sm">AI Design Studio</span>
          <h2 className="text-3xl md:text-4xl font-bold text-primary mt-2">Create & Animate</h2>
          <p className="mt-4 text-gray-600 max-w-2xl mx-auto">
            Use our advanced AI tools to visualize your renovation ideas. Generate stunning concepts or animate existing photos.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="flex flex-col h-full">
            <ImageGenerator />
          </div>
          <div className="flex flex-col h-full">
            <VeoVideoGenerator />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Tools;