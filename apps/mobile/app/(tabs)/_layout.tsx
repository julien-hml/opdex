import { Tabs } from "expo-router"
import {
  LayersIcon,
  LibraryIcon,
  type LucideIcon,
  SearchIcon,
  UserIcon,
} from "lucide-react-native"
import type { ColorValue } from "react-native"

const tabIcon =
  (Icon: LucideIcon) =>
  ({ color, size }: { color: ColorValue; size: number }) => (
    <Icon color={String(color)} size={size} />
  )

const TabsLayout = () => (
  <Tabs screenOptions={{ headerTitleStyle: { fontWeight: "700" } }}>
    <Tabs.Screen
      name="index"
      options={{ title: "Sets", tabBarIcon: tabIcon(LayersIcon) }}
    />
    <Tabs.Screen
      name="search"
      options={{ title: "Cards", tabBarIcon: tabIcon(SearchIcon) }}
    />
    <Tabs.Screen
      name="collection"
      options={{ title: "Collection", tabBarIcon: tabIcon(LibraryIcon) }}
    />
    <Tabs.Screen
      name="profile"
      options={{ title: "Profile", tabBarIcon: tabIcon(UserIcon) }}
    />
  </Tabs>
)

export default TabsLayout
