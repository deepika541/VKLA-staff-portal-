import { StyleSheet, View } from 'react-native';
import { PortalProvider, usePortal } from './context/PortalContext';
import { AttendanceTrackingScreen } from './screens/AttendanceTrackingScreen';
import { BatchTestRecordsScreen } from './screens/BatchTestRecordsScreen';
import { CameraSettingsScreen } from './screens/CameraSettingsScreen';
import { ClassesTestRecordsScreen } from './screens/ClassesTestRecordsScreen';
import { FaceCheckScreen } from './screens/FaceCheckScreen';
import { FaceRegistrationScreen } from './screens/FaceRegistrationScreen';
import { HomeScreen } from './screens/HomeScreen';
import { LoadingScreen } from './screens/LoadingScreen';
import { LoginScreen } from './screens/LoginScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { PermissionsScreen } from './screens/PermissionsScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { RegularizationScreen } from './screens/RegularizationScreen';
import { SalaryPayslipScreen } from './screens/SalaryPayslipScreen';
import { StudentAttendanceScreen } from './screens/StudentAttendanceScreen';
import { StudentDetailsScreen } from './screens/StudentDetailsScreen';
import { StudentDirectoryScreen } from './screens/StudentDirectoryScreen';

function ScreenRouter() {
  const { screen } = usePortal();

  switch (screen) {
    case 'loading':
      return <LoadingScreen />;
    case 'login':
      return <LoginScreen />;
    case 'home':
      return <HomeScreen />;
    case 'notifications':
      return <NotificationsScreen />;
    case 'profile':
      return <ProfileScreen />;
    case 'face-registration':
      return <FaceRegistrationScreen />;
    case 'camera-settings':
      return <CameraSettingsScreen />;
    case 'permissions':
      return <PermissionsScreen />;
    case 'checkin':
      return <FaceCheckScreen key="checkin" mode="checkin" />;
    case 'attendance':
      return <AttendanceTrackingScreen />;
    case 'checkout':
      return <FaceCheckScreen key="checkout" mode="checkout" />;
    case 'regularization':
      return <RegularizationScreen />;
    case 'student-attendance':
      return <StudentAttendanceScreen />;
    case 'students':
      return <StudentDirectoryScreen />;
    case 'student-details':
      return <StudentDetailsScreen />;
    case 'classes':
      return <ClassesTestRecordsScreen />;
    case 'batch-test-records':
      return <BatchTestRecordsScreen />;
    case 'salary':
      return <SalaryPayslipScreen />;
    default:
      return <HomeScreen />;
  }
}

export default function App() {
  return (
    <PortalProvider>
      <View style={styles.root}>
        <ScreenRouter />
      </View>
    </PortalProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
});
