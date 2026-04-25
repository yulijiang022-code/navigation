export type ScreenId = 
  | 'navigation' 
  | 'saved-places' 
  | 'settings' 
  | 'account' 
  | 'appearance' 
  | 'about' 
  | 'connect';

export interface NavigationState {
  currentScreen: ScreenId;
  transition?: 'none' | 'push' | 'push_back';
}
