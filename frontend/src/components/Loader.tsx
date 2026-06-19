import React from 'react';

const Loader: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
      <div className="relative w-12 h-12">
        {/* Outer ring */}
        <div className="absolute inset-0 rounded-full border-4 border-primary/20 animate-pulse" />
        {/* Spinning arc */}
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-indigo-400 animate-spin" />
      </div>
      <p className="text-xs text-muted-foreground animate-pulse font-medium tracking-wide">
        Generating schedule with Gemini AI...
      </p>
    </div>
  );
};

export default Loader;
