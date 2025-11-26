import React from 'react';

interface AboutProps {
  craftsmanImage: string;
}

const About: React.FC<AboutProps> = ({ craftsmanImage }) => {
  return (
    <section className="py-20 bg-gray-50 min-h-screen flex items-center">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-primary mb-4">About Dieulimbo Decor</h2>
          <div className="w-24 h-1 bg-secondary mx-auto"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* User Image 1 - Craftsman */}
          <div className="relative h-[600px] w-full shadow-2xl rounded-2xl overflow-hidden border-8 border-white group">
            <img 
              src={craftsmanImage} 
              alt="Lead Craftsman at Dieulimbo Decor" 
              className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
            />
            {/* Overlay for professionalism */}
            <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent opacity-80"></div>
            
            <div className="absolute bottom-8 left-8 right-8 text-white">
                <h3 className="text-2xl font-bold text-secondary">Master Craftsmanship</h3>
                <p className="text-gray-200 mt-2">Dedicated to perfection in every tile and pipe.</p>
            </div>
          </div>

          <div className="space-y-8 text-lg text-gray-700">
            <div>
              <h3 className="text-2xl font-bold text-primary mb-4">Crafting Excellence Since Day One</h3>
              <p className="leading-relaxed text-gray-600">
                At <span className="font-bold text-primary">Dieulimbo Decor</span>, we believe in transforming spaces into works of art. 
                With years of experience in the industry, we are dedicated to providing top-notch services in tiling, interior decor, 
                and plumbing to both residential and commercial clients.
              </p>
            </div>
            
            <p className="leading-relaxed text-gray-600">
              Our mission is to deliver exceptional craftsmanship, innovative design, and reliable service. 
              We pride ourselves on our attention to detail, commitment to quality, and passion for creating 
              beautiful and functional environments.
            </p>

            <div className="bg-white p-8 rounded-xl border-l-4 border-secondary shadow-md relative">
              <span className="text-6xl text-gray-200 absolute top-0 left-4 -mt-4">"</span>
              <p className="italic text-gray-600 relative z-10 pl-2">
                Whether you're looking to refresh a single room or undertake a complete renovation, our team of skilled professionals 
                is here to guide you every step of the way. We work closely with our clients to understand their vision and bring it 
                to life with precision and creativity.
              </p>
            </div>

            <div className="flex gap-4 pt-4">
                <div className="text-center">
                    <h4 className="text-3xl font-bold text-secondary">500+</h4>
                    <p className="text-sm text-gray-500">Projects Completed</p>
                </div>
                <div className="w-px bg-gray-300 h-12"></div>
                <div className="text-center">
                    <h4 className="text-3xl font-bold text-secondary">100%</h4>
                    <p className="text-sm text-gray-500">Client Satisfaction</p>
                </div>
                <div className="w-px bg-gray-300 h-12"></div>
                 <div className="text-center">
                    <h4 className="text-3xl font-bold text-secondary">10+</h4>
                    <p className="text-sm text-gray-500">Years Experience</p>
                </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;