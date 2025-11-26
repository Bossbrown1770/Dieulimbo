import React, { useState, useRef } from 'react';
import { Upload as UploadIcon, X, Check, FileVideo, Loader2, AlertTriangle, Terminal, Copy, Settings, Zap, Database } from 'lucide-react';
import { GalleryItem, GalleryCategory } from '../types';
import { supabase } from '../services/supabaseClient';

interface UploadProps {
  onAddItem: (item: GalleryItem) => void;
}

interface ErrorDetails {
  title: string;
  message: string;
  sql?: string;
}

type CompressionLevel = 'low' | 'medium' | 'high';

const Upload: React.FC<UploadProps> = ({ onAddItem }) => {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<GalleryCategory>('Tiling');
  const [isCompressing, setIsCompressing] = useState(false);
  const [uploadError, setUploadError] = useState<ErrorDetails | null>(null);
  
  // Compression State
  const [compressionLevel, setCompressionLevel] = useState<CompressionLevel>('medium');
  
  // Default seeding state
  const [isSeeding, setIsSeeding] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const categories: GalleryCategory[] = ['Tiling', 'Plumbing', 'Decor', 'Videos', 'Renovation'];

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert("SQL copied to clipboard! Run this in your Supabase SQL Editor.");
  };

  const getCompressionSettings = (level: CompressionLevel) => {
      switch (level) {
          case 'low': return { quality: 0.5, maxWidth: 800, label: 'Low (Fastest, Smallest File)' };
          case 'high': return { quality: 0.9, maxWidth: 2048, label: 'High (Best Quality)' };
          case 'medium': 
          default: return { quality: 0.75, maxWidth: 1280, label: 'Medium (Balanced)' };
      }
  };

  // Client-side compression
  const compressImage = (file: File): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
           const canvas = document.createElement('canvas');
           const ctx = canvas.getContext('2d');
           if (!ctx) {
               reject(new Error("Could not get canvas context"));
               return;
           }

           const settings = getCompressionSettings(compressionLevel);
           const maxWidth = settings.maxWidth;
           let width = img.width;
           let height = img.height;

           if (width > maxWidth) {
               height = Math.round((height * maxWidth) / width);
               width = maxWidth;
           }

           canvas.width = width;
           canvas.height = height;
           ctx.drawImage(img, 0, 0, width, height);
           
           canvas.toBlob((blob) => {
               if (blob) resolve(blob);
               else reject(new Error("Canvas to Blob failed"));
           }, 'image/jpeg', settings.quality);
        };
        img.onerror = (error) => reject(error);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement> | React.DragEvent) => {
    let selectedFile: File | null = null;
    if (e.type === "drop") {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        selectedFile = (e as React.DragEvent).dataTransfer.files[0];
    } else {
        selectedFile = (e as React.ChangeEvent<HTMLInputElement>).target.files?.[0] || null;
    }

    if (selectedFile) {
        setFile(selectedFile);
        setUploadError(null); // Clear previous errors
        
        // Create preview
        if (selectedFile.type.startsWith('image/')) {
            const objectUrl = URL.createObjectURL(selectedFile);
            setPreview(objectUrl);
        } else if (selectedFile.type.startsWith('video/')) {
             setPreview(null);
             setCategory('Videos');
        }
    }
  };

  const handleError = (error: any) => {
    let msg = error.message || "Unknown error";
    let code = error.code || ""; // Postgres error code
    let errTitle = "Upload Failed";
    let sqlFix = "";

    // Normalize error message for easier matching
    const lowerMsg = msg.toLowerCase();

    console.error("Upload Error:", error);

    // 1. Bucket Missing
    if (lowerMsg.includes("bucket not found") || (error.statusCode === '404' && lowerMsg.includes('bucket'))) {
            errTitle = "Configuration Error: Storage Bucket Missing";
            msg = "The 'media' storage bucket was not found. Please run this SQL to create it.";
            sqlFix = `-- Create the storage bucket
insert into storage.buckets (id, name, public) 
values ('media', 'media', true)
on conflict (id) do nothing;

-- Enable public access policies
create policy "Public Access" on storage.objects for select using ( bucket_id = 'media' );
create policy "Public Upload" on storage.objects for insert with check ( bucket_id = 'media' );`;
    } 
    // 2. Table Missing (42P01 is Postgres code for undefined_table, PGRST205 is PostgREST specific)
    else if (code === '42P01' || code === 'PGRST205' || lowerMsg.includes("relation") || lowerMsg.includes("does not exist")) {
            errTitle = "Configuration Error: Database Table Missing";
            msg = "The 'gallery_items' table does not exist. Please run this SQL to create it.";
            sqlFix = `-- Create the table
create table if not exists public.gallery_items (
  id bigint generated by default as identity primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  src text not null,
  alt text,
  category text,
  is_video boolean default false,
  description text
);

-- Enable Security
alter table public.gallery_items enable row level security;

-- Create policies
create policy "Public items are viewable by everyone" on public.gallery_items for select using ( true );
create policy "Anyone can upload items" on public.gallery_items for insert with check ( true );`;
    }
    // 3. Permission Denied (RLS policy missing) - 42501
    else if (code === '42501' || lowerMsg.includes("permission denied") || lowerMsg.includes("row-level security")) {
         errTitle = "Permission Error";
         msg = "You don't have permission to write to the database or storage. You likely need to add INSERT policies.";
         sqlFix = `-- Allow anyone to insert into the table
create policy "Anyone can upload items" on public.gallery_items for insert with check ( true );

-- Allow anyone to upload to the bucket
create policy "Public Upload" on storage.objects for insert with check ( bucket_id = 'media' );`;
    }
    
    setUploadError({
        title: errTitle,
        message: msg,
        sql: sqlFix
    });
  }

  const handleSeedDefaults = async () => {
      if (!confirm("This will upload the default Craftsman and Logo images to your database for permanent storage. Continue?")) return;
      
      setIsSeeding(true);
      setUploadError(null);

      // SVG Data URI for Logo
      const logoDataUri = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA1MDAgNTAwIiBzdHlsZT0iYmFja2dyb3VuZC1jb2xvcjojMWUzYThhOyI+CiAgPCEtLSBPdXRlciBEaWFtb25kIC0tPgogIDxwYXRoIGQ9Ik0yNTAgNTAgTDQ1MCAyNTAgTDI1MCA0NTAgTDUwIDI1MCBaIiBmaWxsPSJub25lIiBzdHJva2U9IiNmYmJmMjQiIHN0cm9rZS13aWR0aD0iMjAiLz4KICA8IS0tIElubmVyIERpYW1vbmQgLS0+CiAgPHBhdGggZD0iTTI1MCAxMDAgTDQwMCAyNTAgTDI1MCA0MDAgTDEwMCAyNTAgWiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmJiZjI0IiBzdHJva2Utd2lkdGg9IjE1Ii8+CiAgPCEtLSBDZW50ZXIgQ3Jvc3MgLS0+CiAgPHBhdGggZD0iTTI1MCAxMDAgTDI1MCA0MDAgTTEwMCAyNTAgTDQwMCAyNTAiIHN0cm9rZT0iI2ZiYmYyNCIgc3Ryb2tlLXdpZHRoPSIxMCIvPgogIDwhLS0gVGV4dCAtLT4KICA8dGV4dCB4PSI1MCUiIHk9IjkwJSIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iI2ZiYmYyNCIgZm9udC1mYW1pbHk9InNlcmlmIiBmb250LXNpemU9IjQ1IiBmb250LXdlaWdodD0iYm9sZCIgbGV0dGVyLXNwYWNpbmc9IjJweCI+RElFVUxJTUJPIERFQ09SPC90ZXh0Pgo8L3N2Zz4=";

      // Local image file
      const craftsmanUrl = "user_image_1.jpg";

      const defaults = [
          { 
            path: craftsmanUrl, 
            cat: 'Renovation', 
            title: 'Lead Craftsman', 
            desc: 'Our dedicated professional on site.' 
          },
          { 
            path: logoDataUri, // Using the SVG data URI
            cat: 'Decor', 
            title: 'Official Logo', 
            desc: 'Dieulimbo Decor Brand Identity.' 
          }
      ];

      try {
          for (const item of defaults) {
            // 1. Fetch file from URL (works for Data URI too)
            const response = await fetch(item.path);
            if (!response.ok) throw new Error(`Could not load image: ${item.title}`);
            
            const blob = await response.blob();
            // Create a file object
            const ext = item.path.startsWith('data:image/svg') ? 'svg' : 'jpg';
            const file = new File([blob], `default-${item.title.replace(/\s/g,'')}.${ext}`, { type: blob.type });

            // 2. Upload to Storage
            const fileName = `default-${Date.now()}-${Math.random().toString(36).substring(2, 5)}.${ext}`;
            const { error: uploadError } = await supabase.storage.from('media').upload(fileName, file);
            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage.from('media').getPublicUrl(fileName);

            // 3. Insert to DB
            const { data: insertedData, error: dbError } = await supabase
                .from('gallery_items')
                .insert([{
                    src: publicUrl,
                    alt: item.title,
                    description: item.desc,
                    category: item.cat,
                    is_video: false
                }])
                .select();
            
             if (dbError) throw dbError;
             
             // Update local
             onAddItem({
                 id: insertedData?.[0]?.id || Date.now().toString(),
                 src: publicUrl,
                 alt: item.title,
                 description: item.desc,
                 category: item.cat as GalleryCategory,
                 isVideo: false
             });
          }
          alert("Success! Images saved to Database.");
      } catch (error: any) {
          console.error("Seeding failed", error);
          handleError(error);
      } finally {
          setIsSeeding(false);
      }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title) return;

    setIsCompressing(true);
    setUploadError(null);

    try {
        const isVideo = file.type.startsWith('video/');
        let fileToUpload: File | Blob = file;

        // Compress if it's an image
        if (!isVideo) {
            try {
                fileToUpload = await compressImage(file);
            } catch (err) {
                console.warn("Compression failed, uploading original.", err);
            }
        }

        // 1. Upload to Supabase Storage
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
        const filePath = `${fileName}`;
        
        const { error: uploadError } = await supabase.storage
            .from('media') // Assumes bucket name is 'media'
            .upload(filePath, fileToUpload);

        if (uploadError) {
             throw uploadError;
        }

        // 2. Get Public URL
        const { data: { publicUrl } } = supabase.storage
            .from('media')
            .getPublicUrl(filePath);

        // 3. Insert into Supabase DB
        const newDbItem = {
            src: publicUrl,
            alt: title,
            description: description,
            category: category,
            is_video: isVideo ? true : false, 
        };

        const { data: insertedData, error: dbError } = await supabase
            .from('gallery_items')
            .insert([newDbItem])
            .select();

        if (dbError) {
             throw dbError;
        }

        // 4. Update local state
        const newItem: GalleryItem = {
            id: insertedData?.[0]?.id || Date.now().toString(),
            src: publicUrl,
            alt: title,
            description: description,
            category: category,
            isVideo: isVideo
        };

        onAddItem(newItem);
        
        // Reset form
        setFile(null);
        setPreview(null);
        setTitle('');
        setDescription('');
        setIsCompressing(false);
        alert("Uploaded successfully!");

    } catch (error: any) {
        console.error("Error processing file", error);
        handleError(error);
    } finally {
        setIsCompressing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-extrabold text-primary">Upload Project</h2>
          <p className="mt-2 text-gray-600">
            Upload images or videos to the portfolio database.
          </p>
        </div>

        {uploadError && (
          <div className="mb-8 bg-red-50 border border-red-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-start">
              <AlertTriangle className="w-6 h-6 text-red-600 mr-3 mt-1 flex-shrink-0" />
              <div className="flex-grow">
                <h3 className="text-lg font-bold text-red-800">{uploadError.title}</h3>
                <p className="text-red-700 mb-4">{uploadError.message}</p>
                
                {uploadError.sql && (
                  <div className="bg-gray-900 rounded-lg p-4 relative group mt-2 shadow-inner">
                    <div className="flex items-center justify-between text-gray-400 text-xs mb-2 uppercase tracking-wider">
                      <span className="flex items-center"><Terminal className="w-4 h-4 mr-1"/> SQL Editor</span>
                      <button 
                        onClick={() => copyToClipboard(uploadError.sql!)}
                        className="flex items-center hover:text-white transition-colors border border-gray-600 rounded px-2 py-1 hover:bg-gray-800"
                      >
                        <Copy className="w-3 h-3 mr-1" /> Copy Code
                      </button>
                    </div>
                    <code className="block text-green-400 font-mono text-sm overflow-x-auto whitespace-pre-wrap">
                      {uploadError.sql}
                    </code>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions / Defaults */}
        <div className="flex justify-end mb-4">
             <button 
                type="button"
                onClick={handleSeedDefaults}
                disabled={isSeeding}
                className="text-sm bg-blue-100 px-4 py-2 rounded-lg font-medium flex items-center text-primary hover:bg-blue-200 transition-colors shadow-sm"
             >
                <Database className="w-4 h-4 mr-2" />
                {isSeeding ? "Saving Images..." : "Save Default Images to Database"}
             </button>
        </div>

        <div className="bg-white shadow-xl rounded-2xl overflow-hidden">
          <form onSubmit={handleSubmit} className="p-8 space-y-8">
            
            {/* File Drop Zone */}
            <div 
                className={`relative border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center transition-colors cursor-pointer ${
                    dragActive ? 'border-secondary bg-blue-50' : 'border-gray-300 hover:bg-gray-50'
                }`}
                onDragEnter={handleDrag} 
                onDragLeave={handleDrag} 
                onDragOver={handleDrag} 
                onDrop={handleFileSelect}
                onClick={() => fileInputRef.current?.click()}
            >
                <input 
                    ref={fileInputRef}
                    type="file" 
                    className="hidden" 
                    accept="image/*,video/*"
                    onChange={handleFileSelect}
                />

                {file ? (
                    <div className="w-full flex flex-col items-center">
                        {file.type.startsWith('image/') && preview ? (
                            <div className="relative h-64 w-full mb-4">
                                <img src={preview} alt="Preview" className="w-full h-full object-contain rounded-lg" />
                                <button 
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setFile(null);
                                        setPreview(null);
                                        setUploadError(null);
                                    }}
                                    className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full shadow-md hover:bg-red-600"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        ) : (
                            <div className="text-center mb-4">
                                <FileVideo className="w-20 h-20 text-blue-500 mx-auto" />
                                <p className="mt-2 text-sm text-gray-500">Video Selected</p>
                            </div>
                        )}
                        <p className="font-medium text-gray-900">{file.name}</p>
                        <p className="text-xs text-gray-500">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                    </div>
                ) : (
                    <>
                        <div className="bg-blue-100 p-4 rounded-full mb-4">
                            <UploadIcon className="w-8 h-8 text-primary" />
                        </div>
                        <p className="text-lg font-medium text-gray-900">Click to upload or drag and drop</p>
                        <p className="text-sm text-gray-500 mt-1">Images or MP4 Videos</p>
                    </>
                )}
            </div>
            
            {/* Compression Settings */}
             <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
                <div className="flex items-center mb-4 text-primary">
                    <Settings className="w-5 h-5 mr-2" />
                    <h3 className="font-semibold">Compression Settings</h3>
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                    {(['low', 'medium', 'high'] as CompressionLevel[]).map((level) => {
                        const settings = getCompressionSettings(level);
                        const isSelected = compressionLevel === level;
                        return (
                            <label 
                                key={level}
                                className={`relative flex flex-col items-center justify-center p-4 rounded-lg cursor-pointer border transition-all ${
                                    isSelected 
                                    ? 'bg-white border-secondary shadow-md ring-1 ring-secondary' 
                                    : 'bg-transparent border-gray-200 hover:bg-white hover:border-gray-300'
                                }`}
                            >
                                <input 
                                    type="radio" 
                                    name="compression" 
                                    value={level}
                                    checked={isSelected}
                                    onChange={() => setCompressionLevel(level)}
                                    className="sr-only"
                                />
                                <Zap className={`w-6 h-6 mb-2 ${isSelected ? 'text-secondary' : 'text-gray-400'}`} />
                                <span className={`font-bold capitalize ${isSelected ? 'text-primary' : 'text-gray-600'}`}>
                                    {level}
                                </span>
                                <span className="text-xs text-center text-gray-400 mt-1">
                                    {level === 'low' && "Max 800px"}
                                    {level === 'medium' && "Max 1280px"}
                                    {level === 'high' && "Max 2048px"}
                                </span>
                            </label>
                        );
                    })}
                </div>
                <p className="text-xs text-gray-400 mt-3 text-center">
                    *Compression automatically applies to images. Video compression options are available but limited by browser capabilities.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Project Title</label>
                    <input 
                        type="text" 
                        required
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-secondary focus:border-transparent outline-none"
                        placeholder="e.g., Modern Bathroom Renovation"
                    />
                </div>

                <div className="col-span-2 sm:col-span-1">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                    <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value as GalleryCategory)}
                        className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-secondary focus:border-transparent outline-none bg-white"
                    >
                        {categories.map((cat) => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </select>
                </div>

                <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-secondary focus:border-transparent outline-none"
                        rows={4}
                        placeholder="Details about the materials, challenges, or design choices..."
                    />
                </div>
            </div>

            <div className="flex justify-end pt-4">
                <button
                    type="submit"
                    disabled={isCompressing || !file}
                    className={`px-8 py-3 rounded-lg font-bold text-white shadow-md flex items-center ${
                        isCompressing || !file 
                        ? 'bg-gray-400 cursor-not-allowed' 
                        : 'bg-secondary hover:bg-amber-500'
                    }`}
                >
                    {isCompressing ? (
                        <>
                            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                            Processing...
                        </>
                    ) : (
                        <>
                            <Check className="w-5 h-5 mr-2" />
                            Upload Project
                        </>
                    )}
                </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
};

export default Upload;