import { AppRegistry } from 'react-native';
import App from './App.tsx';
import './index.css';

const APP_KEY = 'VKLAAcademyStaffPortal';

AppRegistry.registerComponent(APP_KEY, () => App);
AppRegistry.runApplication(APP_KEY, {
  rootTag: document.getElementById('root'),
});
