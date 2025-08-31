#import <GoogleMaps/GoogleMaps.h>

- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions {
    [GMSServices provideAPIKey:@"AIzaSyA-ZCuqKn6cXlq7rZH91Sg7uP8BZUb9oYs"];
    return YES;
}