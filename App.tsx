import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Home from './components/Home';
import About from './components/About';
import Services from './components/Services';
import Contact from './components/Contact';
import Upload from './components/Upload';
import Gallery from './components/Gallery';
import { GalleryItem } from './types';
import { supabase } from './services/supabaseClient';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState('home');

  // CENTRALIZED IMAGE SOURCE:
  // Points to the local file 'user_image_1.jpg'. 
  // Please ensure this file exists in your project's public/root directory.
  const craftsmanUrl = "user_image_1.jpg";
  
  // Custom SVG Data URI for Dieulimbo Decor Logo
  const logoUrl = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA1MDAgNTAwIiBzdHlsZT0iYmFja2dyb3VuZC1jb2xvcjojMWUzYThhOyI+CiAgPCEtLSBPdXRlciBEaWFtb25kIC0tPgogIDxwYXRoIGQ9Ik0yNTAgNTAgTDQ1MCAyNTAgTDI1MCA0NTAgTDUwIDI1MCBaIiBmaWxsPSJub25lIiBzdHJva2U9IiNmYmJmMjQiIHN0cm9rZS13aWR0aD0iMjAiLz4KICA8IS0tIElubmVyIERpYW1vbmQgLS0+CiAgPHBhdGggZD0iTTI1MCAxMDAgTDQwMCAyNTAgTDI1MCA0MDAgTDEwMCAyNTAgWiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmJiZjI0IiBzdHJva2Utd2lkdGg9IjE1Ii8+CiAgPCEtLSBDZW50ZXIgQ3Jvc3MgLS0+CiAgPHBhdGggZD0iTTI1MCAxMDAgTDI1MCA0MDAgTTEwMCAyNTAgTDQwMCAyNTAiIHN0cm9rZT0iI2ZiYmYyNCIgc3Ryb2tlLXdpZHRoPSIxMCIvPgogIDwhLS0gVGV4dCAtLT4KICA8dGV4dCB4PSI1MCUiIHk9IjkwJSIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iI2ZiYmYyNCIgZm9udC1mYW1pbHk9InNlcmlmIiBmb250LXNpemU9IjQ1IiBmb250LXdlaWdodD0iYm9sZCIgbGV0dGVyLXNwYWNpbmc9IjJweCI+RElFVUxJTUJPIERFQ09SPC90ZXh0Pgo8L3N2Zz4=";

  // Static Data (Fallback & Initial)
  const staticItems: GalleryItem[] = [
    {
      id: 'default-user-1',
      src: craftsmanUrl,
      alt: 'Expert Craftsman',
      category: 'Plumbing',
      description: 'Dedicated professional ensuring quality in every pipe and tile.'
    },
    {
      id: 'default-user-2',
      src: logoUrl,
      alt: 'Dieulimbo Decor Logo',
      category: 'Decor',
      description: 'The symbol of excellence in interior design.'
    },
    {
      id: '1',
      src: 'https://images.unsplash.com/photo-1584622050111-993a426fbf0a?auto=format&fit=crop&q=80&w=800',
      alt: 'Our Lead Craftsman',
      category: 'Tiling',
      description: 'Expert tiling installation in progress.'
    },
    {
      id: '2',
      src: 'https://images.unsplash.com/photo-1631679706909-1844bbd07221?auto=format&fit=crop&q=80&w=800',
      alt: 'Dieulimbo Decor Brand',
      category: 'Decor',
      description: 'Our official branding.'
    },
    {
      id: '3',
      src: 'https://images.unsplash.com/photo-1620626012053-93f26f996b4c?auto=format&fit=crop&q=80&w=800',
      alt: 'Modern Bathroom Tiling',
      category: 'Tiling',
      description: 'Luxurious marble bathroom finish.'
    },
    {
      id: '4',
      src: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&q=80&w=800',
      alt: 'Kitchen Plumbing Setup',
      category: 'Plumbing',
      description: 'High-end kitchen fixture installation.'
    },
    {
      id: '5',
      src: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=800',
      alt: 'Living Room Decor',
      category: 'Decor',
      description: 'Contemporary living room design.'
    },
    {
        id: 'video-1',
        src: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
        alt: 'Project Walkthrough',
        category: 'Videos',
        isVideo: true,
        description: 'A complete walkthrough of our latest renovation.'
    }
  ];

  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(staticItems);

  // Fetch from Supabase on load
  useEffect(() => {
    const fetchGalleryItems = async () => {
      try {
        const { data, error } = await supabase
          .from('gallery_items')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) {
          // Gracefully handle missing table error
          if (error.code === 'PGRST205') {
            console.warn('Supabase table "gallery_items" not found. Falling back to static data. Please run the SQL in SUPABASE_SETUP.md to set up the database.');
            return;
          }
          console.error('Error fetching gallery items:', JSON.stringify(error, null, 2));
          return;
        }

        if (data && data.length > 0) {
          // Map DB response to GalleryItem type
          const dbItems: GalleryItem[] = data.map((item: any) => ({
             id: item.id.toString(),
             src: item.src,
             alt: item.alt,
             category: item.category,
             // Handle both snake_case (DB default) and camelCase
             isVideo: item.is_video || item.isVideo || false,
             description: item.description
          }));
          
          // Merge: DB items first, then static
          setGalleryItems([...dbItems, ...staticItems]);
        }
      } catch (err: any) {
        console.error('Unexpected error fetching items:', err.message || JSON.stringify(err));
      }
    };

    fetchGalleryItems();
  }, []);

  const handleAddItem = (newItem: GalleryItem) => {
    setGalleryItems(prev => [newItem, ...prev]);
    // Navigate to gallery to see the result
    setCurrentPage('gallery');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <Home onNavigate={setCurrentPage} recentItems={galleryItems.slice(0, 3)} />;
      case 'about':
        return <About craftsmanImage={craftsmanUrl} />;
      case 'services':
        return <Services />;
      case 'gallery':
        return <Gallery items={galleryItems} />;
      case 'upload':
        return <Upload onAddItem={handleAddItem} />;
      case 'contact':
        return <Contact />;
      default:
        return <Home onNavigate={setCurrentPage} recentItems={galleryItems.slice(0, 3)} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 flex flex-col">
      <Navbar currentPage={currentPage} onNavigate={setCurrentPage} />
      
      <main className="flex-grow">
         {renderPage()}
      </main>

      {/* Footer */}
      <footer className="bg-primary text-gray-400 py-12 border-t border-blue-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                <div className="col-span-1 md:col-span-1">
                    <h3 className="text-secondary text-lg font-bold mb-4">DIEULIMBO DECOR</h3>
                    <p className="text-sm leading-relaxed">
                        Transforming spaces with precision and passion. Your partner in premium interior solutions.
                    </p>
                </div>
                <div>
                    <h4 className="text-white font-bold mb-4">Services</h4>
                    <ul className="space-y-2 text-sm">
                        <li><button onClick={() => setCurrentPage('services')} className="hover:text-secondary">Tiling</button></li>
                        <li><button onClick={() => setCurrentPage('services')} className="hover:text-secondary">Plumbing</button></li>
                        <li><button onClick={() => setCurrentPage('services')} className="hover:text-secondary">Decor</button></li>
                    </ul>
                </div>
                <div>
                    <h4 className="text-white font-bold mb-4">Company</h4>
                    <ul className="space-y-2 text-sm">
                        <li><button onClick={() => setCurrentPage('about')} className="hover:text-secondary">About Us</button></li>
                        <li><button onClick={() => setCurrentPage('gallery')} className="hover:text-secondary">Portfolio</button></li>
                        <li><button onClick={() => setCurrentPage('contact')} className="hover:text-secondary">Contact</button></li>
                    </ul>
                </div>
                 <div>
                    <h4 className="text-white font-bold mb-4">Admin</h4>
                    <ul className="space-y-2 text-sm">
                        <li><button onClick={() => setCurrentPage('upload')} className="hover:text-secondary">Upload Work</button></li>
                    </ul>
                </div>
            </div>
          <div className="border-t border-blue-800 pt-8 text-center text-sm">
            <p>&copy; {new Date().getFullYear()} Dieulimbo Decor. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;