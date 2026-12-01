import { Stack } from "expo-router";

export default function HomeLayout() {

    return (

        <Stack

            screenOptions={{

                headerTintColor: "#3D622C",

                headerStyle: {
                    backgroundColor: "#F4ECE5",
                },

                headerTitleStyle: {
                    fontWeight: "700",
                },

            }}

        >

            <Stack.Screen
                name="index"
                options={{
                    headerShown: false,
                }}
            />

            <Stack.Screen
                name="find-groceries"
                options={{
                    title: "Find Groceries",
                }}
            />

            <Stack.Screen
                name="healthy-restaurants"
                options={{
                    title: "Healthy Restaurants",
                }}
            />

            <Stack.Screen
                name="recipe"
                options={{
                    title: "Recipes",
                }}
            />

        </Stack>

    );

}