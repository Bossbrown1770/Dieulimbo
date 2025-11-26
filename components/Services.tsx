import React from 'react';
import { Layers, PenTool, Droplet, Hammer, ShieldCheck, Ruler } from 'lucide-react';

const Services: React.FC = () => {
  const services = [
    {
      icon: <Layers className="w-8 h-8 text-secondary" />,
      title: "Tiling Sales & Installation",
      description: "We offer a wide range of high-quality tiles and provide expert installation for floors, walls, and backsplashes. Precision leveling and durable grouting guaranteed."
    },
    {
      icon: <PenTool className="w-8 h-8 text-secondary" />,
      title: "Interior Decor",
      description: "Transform your living or working space with our custom interior design services. We blend color palettes, textures, and furniture to create a cohesive look."
    },
    {
      icon: <Droplet className="w-8 h-8 text-secondary" />,
      title: "Professional Plumbing",
      description: "From fixing leaks to full bathroom renovations, our certified plumbers ensure your systems are efficient, safe, and built to last."
    },
    {
      icon: <Hammer className="w-8 h-8 text-secondary" />,
      title: "Renovations",
      description: "Complete home or office remodeling services. We manage the entire process from demolition to the final coat of paint."
    },
    {
      icon: <Ruler className="w-8 h-8 text-secondary" />,
      title: "Space Planning",
      description: "Maximize your square footage with our intelligent space planning solutions designed to improve flow and functionality."
    },
    {
      icon: <ShieldCheck className="w-8 h-8 text-secondary" />,
      title: "Maintenance & Repair",
      description: "Ongoing support for all our installations. We keep your tiles pristine and your pipes running smoothly."
    }
  ];

  return (
    <section className="py-16 bg-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="text-primary font-bold uppercase tracking-wider text-sm">What We Do</span>
          <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mt-2 mb-4">Our Premium Services</h2>
          <div className="w-24 h-1 bg-secondary mx-auto rounded-full"></div>
          <p className="mt-6 text-xl text-gray-600 max-w-3xl mx-auto">
            We deliver exceptional craftsmanship across a full spectrum of home improvement services.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <div key={index} className="bg-gray-50 rounded-2xl p-8 hover:shadow-xl transition-all duration-300 border border-gray-100 group hover:-translate-y-2">
              <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-primary transition-colors duration-300">
                {service.icon}
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{service.title}</h3>
              <p className="text-gray-600 leading-relaxed">
                {service.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;