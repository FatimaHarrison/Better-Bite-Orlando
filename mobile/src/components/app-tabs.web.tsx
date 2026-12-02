import { Tabs } from "expo-router";

import BBOIcon from "@/components/BBOIcon";

export default function AppTabs() {

    return (

        <Tabs
            screenOptions={{
                headerShown: false,

                tabBarActiveTintColor: "#FFFFFF",

                tabBarInactiveTintColor: "#DCE8D6",

                tabBarStyle: {
                    backgroundColor: "#3D622C",
                    borderTopWidth: 0,
                },

                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: "600",
                },
            }}
        >

            <Tabs.Screen
                name="(home)"
                options={{
                    title: "Home",
                    tabBarIcon: ({ color }) => (
                        <BBOIcon
                            name="shop"
                            size={22}
color={typeof color === "string" ? color : "#DCE8D6"}                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="favorites"
                options={{
                    title: "Favorites",
                    tabBarIcon: ({ color }) => (
                        <BBOIcon
                            name="heart"
                            size={22}
color={typeof color === "string" ? color : "#DCE8D6"}                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="resources"
                options={{
                    title: "Resources",
                    tabBarIcon: ({ color }) => (
                        <BBOIcon
                            name="recipe"
                            size={22}
color={typeof color === "string" ? color : "#DCE8D6"}                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="profile"
                options={{
                    title: "Profile",
                    tabBarIcon: ({ color }) => (
                        <BBOIcon
                            name="people"
                            size={22}
                            color={typeof color === "string" ? color : "#DCE8D6"}
                        />
                    ),
                }}
            />

        </Tabs>

    );

}