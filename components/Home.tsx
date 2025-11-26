import React from 'react';
import { GalleryItem } from '../types';
import { ArrowRight, Play } from 'lucide-react';

interface HomeProps {
  onNavigate: (page: string) => void;
  recentItems: GalleryItem[];
}

const Home: React.FC<HomeProps> = ({ onNavigate, recentItems }) => {
  return (
    <div className="flex flex-col">
      <section className="relative bg-primary min-h-[calc(100vh-80px)] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 opacity-20">
           {/* Abstract Background Pattern */}
           <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
             <path d="M0 100 C 20 0 50 0 100 100 Z" fill="white" />
             <path d="M0 0 C 50 100 80 100 100 0 Z" fill="white" opacity="0.3" />
           </svg>
        </div>
        
        {/* Background Image Overlay */}
        <div className="absolute inset-0 z-0 opacity-10">
          <img 
            src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=1600" 
            alt="Interior Background" 
            className="w-full h-full object-cover"
          />
        </div>

        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
          <h1 className="text-5xl md:text-7xl font-extrabold text-white mb-8 drop-shadow-xl tracking-tight">
            DIEULIMBO <span className="text-secondary">DECOR</span>
          </h1>
          <p className="text-2xl md:text-3xl text-gray-100 mb-4 font-light">
            Crafted with Care. Designed for You.
          </p>
          <p className="text-lg text-gray-300 mb-10 max-w-2xl mx-auto">
            We transform spaces into works of art with premier tiling, plumbing, and interior decor solutions.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-6">
            <button 
              onClick={() => onNavigate('services')}
              className="bg-secondary text-primary font-bold py-4 px-10 rounded-full hover:bg-white hover:text-primary transition-all transform hover:scale-105 shadow-lg text-lg"
            >
              Explore Services
            </button>
            <button 
              onClick={() => onNavigate('contact')}
              className="bg-transparent border-2 border-secondary text-secondary font-bold py-4 px-10 rounded-full hover:bg-secondary hover:text-primary transition-all text-lg flex items-center justify-center gap-2"
            >
              Get a Quote
            </button>
          </div>
        </div>
      </section>

      {/* Recent Work Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-end mb-10">
                <div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">Recent Work</h2>
                    <div className="w-16 h-1 bg-secondary"></div>
                </div>
                <button 
                    onClick={() => onNavigate('gallery')} 
                    className="flex items-center text-primary font-bold hover:text-secondary transition-colors"
                >
                    View All <ArrowRight className="ml-2 w-5 h-5" />
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {recentItems.map((item) => (
                    <div key={item.id} className="group relative h-64 rounded-xl overflow-hidden shadow-md cursor-pointer" onClick={() => onNavigate('gallery')}>
                        {item.isVideo ? (
                            <div className="w-full h-full bg-black relative">
                                <video 
                                    src={item.src} 
                                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                                />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="bg-white/20 backdrop-blur-md p-3 rounded-full">
                                        <Play className="w-6 h-6 text-white fill-white" />
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <img 
                                src={item.src} 
                                alt={item.alt} 
                                className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500" 
                            />
                        )}
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                            <span className="text-xs font-bold text-secondary uppercase tracking-wider">{item.category}</span>
                            <h3 className="text-white font-bold truncate">{item.alt}</h3>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
