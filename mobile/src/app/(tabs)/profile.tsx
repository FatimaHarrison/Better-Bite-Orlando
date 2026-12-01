import {
    View,
    Text,
    Pressable,
    ActivityIndicator,
    Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link } from "expo-router";
import { useRouter } from "expo-router";

import { useAuth } from "@/context/AuthContext";



export default function ProfileScreen() {

        const router = useRouter();

const {
    user,
    isAuthenticated,
    isLoading,
    signOut,
} = useAuth();

const handleSignOut = () => {

    Alert.alert(
        "Sign Out",
        "Are you sure you want to sign out?",
        [
            {
                text: "Cancel",
                style: "cancel",
            },
            {
                text: "Sign Out",
                style: "destructive",
                onPress: async () => {
                    try {
                        await signOut();
                    } catch {
                        Alert.alert(
                            "Error",
                            "Unable to sign out. Please try again."
                        );
                    }
                },
            },
        ]
    );

};


if (isLoading) {

    return (
        <SafeAreaView
            style={{
                flex: 1,
                backgroundColor: "#FAF6F1",
                justifyContent: "center",
                alignItems: "center",
            }}
        >
            <ActivityIndicator
                size="large"
                color="#3D622C"
            />

            <Text style={{ marginTop: 15 }}>
                Checking your session...
            </Text>

        </SafeAreaView>
    );

}


if (isAuthenticated && user) {

    return (

        <SafeAreaView
            style={{
                flex: 1,
                backgroundColor: "#FAF6F1",
            }}
        >

            <View style={{ padding: 24 }}>

                <Text style={{
                    fontSize: 28,
                    fontWeight: "800",
                    color: "#3D622C",
                    marginBottom: 10,
                }}>
                    My Profile
                </Text>

                <Text style={{
                    color: "#555555",
                    marginBottom: 24,
                }}>
                    Manage your account and dietary preferences.
                </Text>

                {/* Account information */}

                <View style={{
                    backgroundColor: "#A5C2A2",
                    borderRadius: 24,
                    padding: 24,
                }}>

                    <Text style={{
                        fontSize: 24,
                        fontWeight: "800",
                        color: "#315A29",
                        marginBottom: 24,
                    }}>
                        Welcome back, {user.firstName}!
                    </Text>

                    <Text style={{ fontWeight: "700" }}>
                        First Name
                    </Text>

                    <Text style={{ marginBottom: 18 }}>
                        {user.firstName}
                    </Text>

                    <Text style={{ fontWeight: "700" }}>
                        Last Name
                    </Text>

                    <Text style={{ marginBottom: 18 }}>
                        {user.lastName}
                    </Text>

                    <Text style={{ fontWeight: "700" }}>
                        Email Address
                    </Text>

                    <Text style={{ marginBottom: 18 }}>
                        {user.email}
                    </Text>

                    <Text style={{ fontWeight: "700" }}>
                        ZIP Code
                    </Text>

                    <Text>
                        {user.zipcode}
                    </Text>

                </View>

                {/* Sign Out button */}

                <Pressable
                    onPress={handleSignOut}
                    accessibilityRole="button"
                    style={({ pressed }) => ({
                        backgroundColor: "#FFFFFF",
                        borderWidth: 1,
                        borderColor: "#B33A3A",
                        borderRadius: 14,
                        paddingVertical: 16,
                        marginTop: 24,
                        alignItems: "center",
                        opacity: pressed ? 0.8 : 1,
                    })}
                >

                    <Text style={{
                        color: "#B33A3A",
                        fontSize: 16,
                        fontWeight: "700",
                    }}>
                        Sign Out
                    </Text>

                </Pressable>

            </View>

        </SafeAreaView>

    );

}


return (

<SafeAreaView

    style={{
        flex: 1,
        backgroundColor: "#FAF6F1"
        }}
   >

    <View style={{ padding:24 }}>

        {/* Profile header */ }

            <Text style={{
            fontSize: 24,
            fontWeight: "bold",
            color: "#3D622C"
        }}>
            My Profile 👤
        </Text>

        <Text>
           Manage your account and dietary preferences.
        </Text>

        
        {/* Guest profile card */}
        <View 
         style={{
                        backgroundColor: "#A5C2A2",
                        borderRadius: 24,
                        padding: 24,
                        alignItems: "center",
                    }}
                >
        <Text 
            style={{
                fontSize: 24,
                fontWeight: "800",
                color: "#315A29",
                textAlign: "center",
                marginBottom: 15,
            }}
            >
                Welcome to Better Bite! 
            </Text>
            
            <Text 
                        style={{
            fontSize: 14,
            color: "#315A29",
            textAlign: "center",
            lineHeight: 22,
            marginBottom: 25,
        }}
        >
            Sign in to manage your profile, 
            save your favorite places, and personalize your experience. 
        </Text>

        {/* Sign In Button */}

            <Pressable
            onPress={() => router.push("/sign-in")}
            accessibilityRole="button"
            style={({ pressed }) => ({
                backgroundColor:"#315A29",
                borderRadius: 14,
                paddingVertical: 16,
                width: "100%",
                alignItems: "center",
                opacity: pressed ? 0.85 : 1,
            })}
            >
                <Text 
                    style={{
                        color: "#FFFFFF",
                        fontSize: 16,
                        fontWeight: "700",
                    }}
                >
                    Sign In
                </Text>
            
            </Pressable>

                {/* Sign up navigation */}

                <View 
                    style={{
                        flexDirection: "row",
                        justifyContent: "center",
                        alignItems: "center",
                           marginTop: 25,
                            flexWrap: "wrap",
                        }}
                    >
                        <Text 
                                                    style={{
                                color: "#315A29",
                                fontSize: 14,
                            }}
                        >
                            Dont have an account? {""}
                        </Text>
   
 <Link
                            href="/sign-up"
                            style={{
                                color: "#E87522",
                                fontSize: 14,
                                fontWeight: "700",
                                textDecorationLine: "underline",
                            }}
                        >
                            Sign Up
                        </Link>


                </View>
        </View>    

    </View>
    </SafeAreaView>
    );
}