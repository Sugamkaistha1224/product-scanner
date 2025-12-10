import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-white py-8 mt-12">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          
          <div className="flex flex-col items-center md:items-start">
             <h3 className="font-bold text-lg mb-2">Smart Safety Scanner</h3>
             <p className="text-slate-400 text-sm text-center md:text-left max-w-xs">
               Empowering you to make safe, healthy, and intelligent decisions for every product you buy.
             </p>
          </div>

          <div className="flex flex-col md:flex-row gap-8 items-center">
            
            {/* Developer Credit */}
            <div className="flex flex-col items-center">
              <span className="text-xs text-slate-500 mb-1 uppercase tracking-wide">Developed By</span>
              <a 
                href="https://www.kaisthagroups.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:opacity-80 transition-opacity bg-slate-800 px-4 py-2 rounded-lg"
              >
                <img 
                  src="https://www.kaisthagroups.com/logo-dark.png" 
                  alt="KaisthaGroups" 
                  className="h-6 object-contain"
                />
                <span className="font-semibold text-sm">KaisthaGroups</span>
              </a>
            </div>

            {/* Platform Credit */}
            <div className="flex flex-col items-center">
              <span className="text-xs text-slate-500 mb-1 uppercase tracking-wide">Platform</span>
              <a 
                href="https://kgs-alfa-tech.vercel.app/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:opacity-80 transition-opacity bg-slate-800 px-4 py-2 rounded-lg"
              >
                <img 
                  src="https://sugamimage.carrd.co/assets/images/image09.jpg?v=85f4dc59" 
                  alt="Alfa-Tech" 
                  className="h-6 w-6 rounded-full object-cover"
                />
                <span className="font-semibold text-sm">Alfa-Tech</span>
              </a>
            </div>

          </div>
        </div>
        
        <div className="border-t border-slate-800 mt-8 pt-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} Smart Product Safety Checker. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
