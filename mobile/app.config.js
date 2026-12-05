module.exports = ({ config }) => {
    const localPreview =
        process.env.BBO_LOCAL_PREVIEW === "true";

    return {
        ...config,

        plugins: [
            ...(config.plugins || []),

            [
                "expo-build-properties",
                {
                    android: {
                        usesCleartextTraffic: localPreview,

                        // Prevent R8-related native startup crashes
                        enableMinifyInReleaseBuilds: false,
                        enableShrinkResourcesInReleaseBuilds: false,
                    },
                },
            ],
        ],
    };
};