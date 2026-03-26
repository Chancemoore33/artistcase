import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.artistcase.app',
  appName: 'Artistcase',
  webDir: 'out',
  server: {
    allowNavigation: ['*'],
    cleartext: true,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      backgroundColor: '#9333ea',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      iosSpinnerStyle: 'small',
      spinnerColor: '#ffffff',
    },
    StatusBar: {
      style: 'dark',
      backgroundColor: '#9333ea',
    },
    Camera: {
      permissions: {
        camera: 'Artistcase needs access to your camera to take photos and videos for your posts.',
        photos: 'Artistcase needs access to your photo library to select images and videos.',
      },
    },
    App: {
      launchUrl: 'https://artistcase.com',
    },
    AdMob: {
      appIdAndroid: 'ca-app-pub-5050501655661771~your-android-app-id',
      appIdIOS: 'ca-app-pub-5050501655661771~your-ios-app-id',
      bannerUnitIdAndroid: 'ca-app-pub-5050501655661771/4387618282',
      bannerUnitIdIOS: 'ca-app-pub-5050501655661771/4387618282',
    },
  },
};

export default config;
