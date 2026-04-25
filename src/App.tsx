/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ScreenId } from './types.ts';
import NavigationScreen from './screens/NavigationScreen.tsx';
import SavedPlacesScreen from './screens/SavedPlacesScreen.tsx';
import SettingsScreen from './screens/SettingsScreen.tsx';
import AccountSettingsScreen from './screens/AccountSettingsScreen.tsx';
import AppearanceScreen from './screens/AppearanceScreen.tsx';
import AboutScreen from './screens/AboutScreen.tsx';
import ConnectedDevicesScreen from './screens/ConnectedDevicesScreen.tsx';
import BottomNav from './components/BottomNav.tsx';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenId>('navigation');
  const [direction, setDirection] = useState(0); // 1 for forward, -1 for back, 0 for none
  const [isNavigating, setIsNavigating] = useState(false);

  const navigateTo = (screen: ScreenId, transition: 'none' | 'push' | 'push_back' = 'none') => {
    if (transition === 'push') setDirection(1);
    else if (transition === 'push_back') setDirection(-1);
    else setDirection(0);
    
    setCurrentScreen(screen);
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'navigation':
        return <NavigationScreen navigateTo={navigateTo} isNavigating={isNavigating} setIsNavigating={setIsNavigating} />;
      case 'saved-places':
        return <SavedPlacesScreen navigateTo={navigateTo} />;
      case 'settings':
        return <SettingsScreen navigateTo={navigateTo} />;
      case 'account':
        return <AccountSettingsScreen navigateTo={navigateTo} />;
      case 'appearance':
        return <AppearanceScreen navigateTo={navigateTo} />;
      case 'about':
        return <AboutScreen navigateTo={navigateTo} />;
      case 'connect':
        return <ConnectedDevicesScreen navigateTo={navigateTo} />;
      default:
        return <NavigationScreen navigateTo={navigateTo} isNavigating={isNavigating} setIsNavigating={setIsNavigating} />;
    }
  };

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? '100%' : direction < 0 ? '-100%' : 0,
      opacity: direction === 0 ? 0 : 1,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      x: direction > 0 ? '-100%' : direction < 0 ? '100%' : 0,
      opacity: direction === 0 ? 0 : 1,
    }),
  };

  // Only show bottom nav on main screens
  const showBottomNav = ['navigation', 'saved-places', 'settings'].includes(currentScreen);

  return (
    <div id="app-container" className="relative w-full h-screen overflow-hidden bg-background">
      <AnimatePresence mode="popLayout" custom={direction} initial={false}>
        <motion.div
          key={currentScreen}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            x: { type: 'spring', stiffness: 300, damping: 30 },
            opacity: { duration: 0.2 },
          }}
          className="w-full h-full"
        >
          {renderScreen()}
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        {(showBottomNav && !isNavigating) && (
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed bottom-0 left-0 w-full z-50 px-4 pb-0 pointer-events-none"
          >
            <div className="pointer-events-auto">
              <BottomNav currentScreen={currentScreen} navigateTo={navigateTo} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

