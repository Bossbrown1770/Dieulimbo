import React, { useState } from 'react';
import { Menu, X, Upload } from 'lucide-react';

interface NavbarProps {
  currentPage: string;
  onNavigate: (section: string) => void;
}

const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate }) => {
  const [isOpen, setIsOpen] = useState(false);

  // Custom SVG Data URI for Dieulimbo Decor Logo (Blue Background, Gold Diamond)
  const logoUrl = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA1MDAgNTAwIiBzdHlsZT0iYmFja2dyb3VuZC1jb2xvcjojMWUzYThhOyI+CiAgPCEtLSBPdXRlciBEaWFtb25kIC0tPgogIDxwYXRoIGQ9Ik0yNTAgNTAgTDQ1MCAyNTAgTDI1MCA0NTAgTDUwIDI1MCBaIiBmaWxsPSJub25lIiBzdHJva2U9IiNmYmJmMjQiIHN0cm9rZS13aWR0aD0iMjAiLz4KICA8IS0tIElubmVyIERpYW1vbmQgLS0+CiAgPHBhdGggZD0iTTI1MCAxMDAgTDQwMCAyNTAgTDI1MCA0MDAgTDEwMCAyNTAgWiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmJiZjI0IiBzdHJva2Utd2lkdGg9IjE1Ii8+CiAgPCEtLSBDZW50ZXIgQ3Jvc3MgLS0+CiAgPHBhdGggZD0iTTI1MCAxMDAgTDI1MCA0MDAgTTEwMCAyNTAgTDQwMCAyNTAiIHN0cm9rZT0iI2ZiYmYyNCIgc3Ryb2tlLXdpZHRoPSIxMCIvPgogIDwhLS0gVGV4dCAtLT4KICA8dGV4dCB4PSI1MCUiIHk9IjkwJSIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iI2ZiYmYyNCIgZm9udC1mYW1pbHk9InNlcmlmIiBmb250LXNpemU9IjQ1IiBmb250LXdlaWdodD0iYm9sZCIgbGV0dGVyLXNwYWNpbmc9IjJweCI+RElFVUxJTUJPIERFQ09SPC90ZXh0Pgo8L3N2Zz4=";

  const navItems = [
    { label: 'Home', id: 'home' },
    { label: 'About', id: 'about' },
    { label: 'Services', id: 'services' },
    { label: 'Gallery', id: 'gallery' },
    { label: 'Contact', id: 'contact' },
  ];

  return (
    <nav className="bg-primary text-white sticky top-0 z-50 shadow-lg border-b border-blue-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-24">
          <div 
            className="flex items-center cursor-pointer group" 
            onClick={() => onNavigate('home')}
          >
             {/* Logo Image - Increased Size */}
            <div className="relative h-20 w-20 mr-4 bg-white rounded-xl p-1 overflow-hidden shadow-md transition-transform group-hover:scale-105 duration-300 border-2 border-secondary">
                 <img 
                    src={logoUrl}
                    alt="Dieulimbo Decor Logo" 
                    className="h-full w-full object-cover"
                />
            </div>
            
            <div className="flex flex-col">
                 <span className="font-bold text-2xl tracking-wider text-secondary leading-none">DIEULIMBO</span>
                 <span className="text-sm text-gray-300 tracking-[0.25em]">DECOR</span>
            </div>
          </div>
          
          <div className="hidden md:block">
            <div className="ml-10 flex items-center space-x-2">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                    currentPage === item.id 
                    ? 'bg-secondary text-primary font-bold shadow-md' 
                    : 'hover:bg-blue-800 text-gray-200 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
               {/* Upload Button specific style */}
               <button
                  onClick={() => onNavigate('upload')}
                  className={`ml-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 flex items-center ${
                    currentPage === 'upload' 
                    ? 'bg-secondary text-primary font-bold shadow-md' 
                    : 'bg-blue-800 hover:bg-blue-700 text-white border border-blue-600'
                  }`}
                >
                  <Upload className="w-4 h-4 mr-1" />
                  Upload
                </button>
            </div>
          </div>
          
          <div className="-mr-2 flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md hover:bg-blue-800 focus:outline-none"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-blue-900 border-t border-blue-800">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  setIsOpen(false);
                }}
                className={`block px-3 py-3 rounded-md text-base font-medium w-full text-left transition-colors ${
                     currentPage === item.id 
                     ? 'bg-blue-800 text-secondary' 
                     : 'text-gray-300 hover:text-white hover:bg-blue-800'
                }`}
              >
                {item.label}
              </button>
            ))}
             <button
                onClick={() => {
                  onNavigate('upload');
                  setIsOpen(false);
                }}
                className={`block px-3 py-3 rounded-md text-base font-medium w-full text-left transition-colors flex items-center ${
                     currentPage === 'upload' 
                     ? 'bg-blue-800 text-secondary' 
                     : 'text-gray-300 hover:text-white hover:bg-blue-800'
                }`}
              >
                <Upload className="w-5 h-5 mr-2" />
                Upload Work
              </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;