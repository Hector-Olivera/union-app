import { View, ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuthStore } from '@stores/authStore';
import { LOGGED_OUT_ENTRY } from '@constants/routes';
import { Colors } from '@constants/theme';

export default function Index() {
  const { isAuthenticated, loading } = useAuthStore();

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.dark.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={Colors.brand.secondary} />
      </View>
    );
  }

  if (isAuthenticated) return <Redirect href="/(app)" />;
  return <Redirect href={LOGGED_OUT_ENTRY as any} />;
}