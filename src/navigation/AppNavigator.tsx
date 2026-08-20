import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { colors } from '../theme/theme';
import { Icon, IconName } from '../components/Icon';
import { BirdMark } from '../theme/Got7Logo';

import { HomeScreen } from '../screens/HomeScreen';
import { AddRecordScreen } from '../screens/AddRecordScreen';
import { DetailScreen } from '../screens/DetailScreen';
import { ImagePreviewScreen } from '../screens/ImagePreviewScreen';
import { StatsScreen } from '../screens/StatsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { SyncSettingsScreen } from '../screens/SyncSettingsScreen';

export type HomeStackParamList = {
  Home: undefined;
  AddRecord: { editId?: string };
  Detail: { id: string };
  ImagePreview: { images: string[]; index: number };
};
export type StatsStackParamList = { Stats: undefined };
export type ProfileStackParamList = {
  Profile: undefined;
  Login: undefined;
  SyncSettings: undefined;
};

const Tab = createBottomTabNavigator();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const StatsStack = createNativeStackNavigator<StatsStackParamList>();
const ProfileStack = createNativeStackNavigator<ProfileStackParamList>();

function HomeNavigator() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <HomeStack.Screen name="Home" component={HomeScreen} />
      <HomeStack.Screen name="AddRecord" component={AddRecordScreen} />
      <HomeStack.Screen name="Detail" component={DetailScreen} />
      <HomeStack.Screen
        name="ImagePreview"
        component={ImagePreviewScreen}
        options={{ presentation: 'fullScreenModal', animation: 'fade' }}
      />
    </HomeStack.Navigator>
  );
}

function StatsNavigator() {
  return (
    <StatsStack.Navigator screenOptions={{ headerShown: false }}>
      <StatsStack.Screen name="Stats" component={StatsScreen} />
    </StatsStack.Navigator>
  );
}

function ProfileNavigator() {
  return (
    <ProfileStack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <ProfileStack.Screen name="Profile" component={ProfileScreen} />
      <ProfileStack.Screen name="Login" component={LoginScreen} />
      <ProfileStack.Screen name="SyncSettings" component={SyncSettingsScreen} />
    </ProfileStack.Navigator>
  );
}

const TABS: { key: string; label: string; icon: IconName }[] = [
  { key: '记录列表', label: '记录', icon: 'home' },
  { key: '统计', label: '统计', icon: 'chart' },
  { key: '我的', label: '我的', icon: 'user' },
];

function CustomTabBar({ state, navigation }: any) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.tabBar, { paddingBottom: insets.bottom }]}>
      {state.routes.map((route: any, idx: number) => {
        const focused = state.index === idx;
        const tab = TABS.find((t) => t.key === route.name) || TABS[0];
        return (
          <TouchableOpacity
            key={route.key}
            style={styles.tabBtn}
            activeOpacity={0.7}
            onPress={() => navigation.navigate(route.name)}
          >
            {focused ? (
              <View style={styles.activeDot}>
                <Icon name={tab.icon} size={24} color="#fff" />
              </View>
            ) : (
              <Icon name={tab.icon} size={24} color={colors.textSecondary} />
            )}
            <Text style={[styles.tabLabel, { color: focused ? colors.primaryDark : colors.textSecondary }]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export function AppNavigator() {
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="记录列表" component={HomeNavigator} />
      <Tab.Screen name="统计" component={StatsNavigator} />
      <Tab.Screen name="我的" component={ProfileNavigator} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    paddingTop: 8,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    gap: 3,
  },
  activeDot: {
    width: 44,
    height: 30,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: { fontSize: 11, fontWeight: '700' },
});
