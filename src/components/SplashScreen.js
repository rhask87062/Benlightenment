import React from 'react';
import './SplashScreen.css';

const SplashScreen = ({ background, banner, filter }) => {
    // For dynamic imports, we need to use the public folder
    const backgroundPath = `/assets/images/${background}`;
    const bannerPath = `/assets/images/${banner}`;
    
    // Add the filter class if a filter is provided
    const bannerClassName = filter ? `banner ${filter}` : 'banner';
    
    return (
        <div className="splash-screen">
            <img 
                src={backgroundPath} 
                alt="Background" 
                className="background"
                onError={(e) => {
                    console.error('Failed to load background:', backgroundPath);
                    e.target.style.backgroundColor = '#1e3a5f'; // Fallback color
                }}
            />
            <img 
                src={bannerPath} s
                alt="Banner" 
                className={bannerClassName}
                onError={(e) => {
                    console.error('Failed to load banner:', bannerPath);
                }}
            />
        </div>
    );
};

export default SplashScreen; 