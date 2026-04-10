import React, { useState, useEffect } from 'react';
import SplashScreen from './components/SplashScreen';

const App = () => {
    // Define available splash screen themes
    const splashThemes = [
        {
            id: 'pirate',
            background: 'pirate-bg.png',
            banner: 'pirate-banner.png',
            name: 'Pirate Theme',
            filter: 'stormy' // Add a filter property
        },
        {
            id: 'minecraft',
            background: 'minecraft-mine-bg.png',
            banner: 'pixel-banner.png',
            name: 'Minecraft Theme'
            // No filter needed for this theme
        }
    ];

    // State to hold the randomly selected theme
    const [currentTheme, setCurrentTheme] = useState(null);

    // Select a random theme on component mount
    useEffect(() => {
        const randomIndex = Math.floor(Math.random() * splashThemes.length);
        setCurrentTheme(splashThemes[randomIndex]);
        console.log('Selected theme:', splashThemes[randomIndex].name);
    }, []); // Empty dependency array means this runs once on mount

    // Don't render until we have a theme selected
    if (!currentTheme) {
        return null;
    }

    return (
        <div>
            <SplashScreen 
                background={currentTheme.background}
                banner={currentTheme.banner}
                filter={currentTheme.filter} // Pass the filter prop
            />
            {/* Future menu and other components will go here */}
        </div>
    );
};

export default App; 