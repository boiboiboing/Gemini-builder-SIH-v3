
export const getCurrentLocation = (): Promise<{ lat: number, long: number }> => {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error("Geolocation is not supported by your browser."));
        } else {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    resolve({
                        lat: position.coords.latitude,
                        long: position.coords.longitude,
                    });
                },
                () => {
                    reject(new Error("Unable to retrieve your location. Please enable location services."));
                }
            );
        }
    });
};
