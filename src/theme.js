export const theme = {
  colors: {
    // Main colors - Classic Black & White
    background: '#000000',       // Pure black
    surface: '#1A1A1A',          // Dark gray surface
    surfaceHighlight: '#2A2A2A', // Lighter gray for pressed states
    
    // Text colors
    text: '#FFFFFF',             // Pure white
    textSecondary: '#999999',    // Medium gray
    textTertiary: '#666666',     // Dark gray
    
    // Accent colors - Classic monochrome
    accent: '#FFFFFF',           // White accent
    accentDark: '#CCCCCC',       // Light gray for pressed states
    accentGlow: 'rgba(255, 255, 255, 0.15)', // Subtle white glow
    
    // Semantic colors
    success: '#FFFFFF',
    warning: '#999999',
    error: '#FFFFFF',
    
    // UI elements
    border: '#333333',
    divider: '#1A1A1A',
    
    // Gradients (for special effects)
    gradientStart: '#000000',
    gradientEnd: '#1A1A1A',
  },
  
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999,
  },
  
  typography: {
    title: {
      fontSize: 34,
      fontWeight: 'bold',
      letterSpacing: 0.4,
    },
    heading: {
      fontSize: 28,
      fontWeight: '600',
      letterSpacing: 0.36,
    },
    subheading: {
      fontSize: 22,
      fontWeight: '600',
      letterSpacing: 0.35,
    },
    body: {
      fontSize: 17,
      fontWeight: '400',
      letterSpacing: -0.41,
    },
    caption: {
      fontSize: 13,
      fontWeight: '400',
      letterSpacing: -0.08,
    },
  },
  
  shadows: {
    small: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
    },
    medium: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.30,
      shadowRadius: 4.65,
      elevation: 8,
    },
    accent: {
      shadowColor: '#FFFFFF',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 10,
    },
  },
};
