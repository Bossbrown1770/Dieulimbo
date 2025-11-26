import React, { useState, useEffect, useRef } from 'react';
import { GalleryItem, GalleryCategory } from '../types';
import { Play, Loader2 } from 'lucide-react';

interface GalleryProps {
  items: GalleryItem[];
}

// LazyMedia Component handles the lazy loading logic
const LazyMedia: React.FC<{ item: GalleryItem }> = ({ item }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '50px' }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={ref} className="w-full h-full relative bg-gray-200">
      {!isVisible && (
        <div className="absolute inset-0 flex items-center justify-center text-gray-400">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      )}
      
      {isVisible && (
        <>
          {/* Loading Placeholder Overlay */}
          {!isLoaded && (
             <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-10 transition-opacity duration-300">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
             </div>
          )}

          {item.isVideo ? (
             <div className="w-full h-full bg-black relative">
               <video 
                 controls 
                 className={`w-full h-full object-contain transition-opacity duration-500 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
                 src={item.src}
                 preload="metadata"
                 onLoadedData={() => setIsLoaded(true)}
               >
                 Your browser does not support the video tag.
               </video>
               {/* Custom Play Icon Overlay (optional, hides when controls actived usually) */}
               <div className="absolute top-2 right-2 pointer-events-none">
                  <div className="bg-white/20 backdrop-blur-sm p-1.5 rounded-full">
                     <Play className="w-4 h-4 text-white fill-white" />
                  </div>
               </div>
            </div>
          ) : (
             <div className="w-full h-full relative cursor-pointer group">
                <img
                    src={item.src}
                    alt={item.alt}
                    loading="lazy"
                    onLoad={() => setIsLoaded(true)}
                    className={`w-full h-full object-cover transition-all duration-700 ${isLoaded ? 'opacity-100 group-hover:scale-110' : 'opacity-0 scale-100'}`}
                />
                 <div className="absolute inset-0 bg-primary/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
                    <div className="text-center p-4 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                    <span className="inline-block bg-secondary text-primary text-xs font-bold px-3 py-1 rounded-full mb-2">
                        {item.category}
                    </span>
                    <h3 className="text-white font-bold text-lg">{item.alt}</h3>
                    {item.description && <p className="text-gray-200 text-sm mt-1">{item.description}</p>}
                    </div>
                </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

const Gallery: React.FC<GalleryProps> = ({ items }) => {
  const [filter, setFilter] = useState<GalleryCategory>('All');

  const categories: GalleryCategory[] = ['All', 'Tiling', 'Plumbing', 'Decor', 'Videos', 'Renovation'];

  const filteredItems = filter === 'All' 
    ? items 
    : items.filter(item => item.category === filter);

  return (
    <section className="py-16 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-5xl font-bold text-primary mb-4">Our Portfolio</h2>
          <div className="w-24 h-1 bg-secondary mx-auto mb-8"></div>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Explore our recent projects and witness the quality of our craftsmanship.
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-6 py-2 rounded-full font-medium transition-all duration-300 ${
                filter === cat
                  ? 'bg-primary text-white shadow-lg scale-105'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredItems.map((item) => (
            <div key={item.id} className="group relative overflow-hidden rounded-xl shadow-lg bg-white h-80 flex flex-col">
              <LazyMedia item={item} />
            </div>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-20">
             <p className="text-gray-500 text-lg">No items found in this category.</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default Gallery;