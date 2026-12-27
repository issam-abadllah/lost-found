# TP 3 — Answers

## Exercise 1

**Question 1. Open package.json: which versions of the three libraries were installed?**

Installed with `npx expo install expo-image-picker expo-location @react-native-async-storage/async-storage` on Expo SDK 58:

| Library | Version in `package.json` |
| --- | --- |
| `expo-image-picker` | `~58.0.10` |
| `expo-location` | `~58.0.24` |
| `@react-native-async-storage/async-storage` | `2.2.0` |

The `~` prefix pins the minor version to the Expo SDK's compatible release; `npx expo install` resolves versions tested for the installed SDK (unlike `npm install`, which would take the latest version and could cause native version mismatches).

## Exercise 2

**Question 2. The second `useEffect` checks `loaded` before saving. What would happen without this check?**

`items` starts as `[]` while the first effect's `AsyncStorage.getItem(...)` is still pending. Without `if (loaded)`, the second effect would run immediately on mount and write `JSON.stringify([])` over the stored data, erasing the previously saved items before they have even been read. On reload the app would then start from the empty list (or restart from `STARTER_ITEMS` if the save wins the race), so items would disappear. Checking `loaded` guarantees the save effect only runs after loading has finished and `items` holds the real data.

## Exercise 3

**Question 3. What does `result.canceled` contain if you close the gallery without choosing anything?**

`result.canceled` is `true` (and `result.assets` is `null`). The `ImagePickerResult` union is `{ canceled: false; assets: ImagePickerAsset[] } | { canceled: true; assets: null }`, so `if (!result.canceled)` prevents accessing `result.assets[0]` and leaves `photoUri` unchanged.

## Exercise 4

**Question 4. Why does the camera ask for permission, while the gallery picker does not?**

The system gallery picker is an OS-provided chooser: the user actively selects an existing photo and hands that specific media URI to the app, so Android/iOS does not need a separate "photos" permission for `launchImageLibraryAsync`. The camera, on the other hand, accesses a sensitive sensor directly at the user's request, so the OS requires explicit runtime permission (`CAMERA` on Android, `NSCameraUsageDescription` on iOS). That is why `takePhoto()` calls `ImagePicker.requestCameraPermissionsAsync()` first and shows `Alert.alert('Camera access is needed to take a photo.')` if permission is denied, before calling `launchCameraAsync()`.

## Exercise 5

**Question 5. Copy the two numbers shown. Which is the latitude and which is the longitude?**

Example from setting the emulator's location to Paris (`adb emu geo fix <longitude> <latitude>` / Location in extended controls → Set location): the button showed

```text
📍 48.85660, 2.35220
```

(The exact pair depends on the point you picked on the emulator map.) The **first** number is the **latitude** (`coords.latitude.toFixed(5)`), measured north–south between −90 and +90; the **second** number is the **longitude** (`coords.longitude.toFixed(5)`), measured east–west between −180 and +180. Both come from `Location.getCurrentPositionAsync({})` and are displayed with 5 decimal places.

## Exercise 6

**Question 6. Which apps does the share sheet offer? Why does an item saved without a location show no map link?**

`Share.share({ message: 'Found on campus: ...' })` hands plain text to the Android/iOS system share sheet, which lists the apps installed on the device that can receive text. On the Pixel emulator used here, the sheet offered **Quick Share, Chrome, Drive, Google Messages, and Copy to clipboard** (plus "No recommended people to share with" and the text preview `Found on campus: ...`). The exact list depends on what is installed on the device.

An item saved without a location has `latitude === undefined` (and `longitude === undefined`), because `add.tsx` spreads `...coords` only when a location was picked. In `src/app/item/[id].tsx` the map link is rendered conditionally:

```tsx
{item.latitude !== undefined && (
  <Pressable onPress={openMap}>
    <Text style={styles.link}>Open the exact spot in Maps</Text>
  </Pressable>
)}
```

So without saved coordinates there is no URL to open and the link is hidden. When coordinates are present, `Linking.openURL('https://www.google.com/maps/search/?api=1&query=<lat>,<lng>')` opens Google Maps (or the browser on an emulator without a Maps app).

## Exercise 7

**Question 7. What does the app show instead of crashing? Which lines of add.tsx handle this case?**

When Location permission is denied (Settings → Apps → Expo Go → Permissions → Location → Don't allow, or tapping "Don't allow" in the permission dialog), the app stays on the form and shows the native alert **"Location access was refused."** with an **OK** button — verified on the Android emulator. On web `Alert.alert` is a no-op. It does not crash because `useMyLocation` checks the permission status and returns early before requesting a position:

```ts
async function useMyLocation() {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    Alert.alert('Location access was refused.');
    return;
  }
  const position = await Location.getCurrentPositionAsync({});
  setCoords({
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
  });
}
```

The guard `if (status !== 'granted')`, the `Alert.alert(...)`, and the `return;` are the lines that handle denial. `takePhoto()` uses the same pattern with `ImagePicker.requestCameraPermissionsAsync()`.

## Bonus

The gallery and camera return temporary file URIs (`content://` on Android, a temporary `file://` in the cache on iOS) that the OS may clean up. The bonus installs `expo-file-system` and copies each chosen photo into the app's own `Paths.document/photos` directory before saving its permanent URI in `addItem`:

```ts
import { Directory, File, Paths } from 'expo-file-system';

const photosDir = new Directory(Paths.document, 'photos');
if (!photosDir.exists) photosDir.create();
const source = new File(uri);
const destination = new File(photosDir, `item-${Date.now()}.jpg`);
await source.copy(destination);
setPhotoUri(destination.uri);
```

Only done on native platforms (`Platform.OS !== 'web'`), with a fallback to the original URI if copying fails, so the web version keeps working.

## Final questions

**1. What is the difference between `npx expo install` and `npm install`?**

`npx expo install` asks Expo for the version of a package that is compatible with the project's Expo SDK version (and can warn/fix mismatched versions across the project). `npm install <package>` simply installs the newest version published to npm (or whatever range you specify) without checking SDK compatibility, which for native `expo-*` modules can cause "Cannot find native module" or runtime version-mismatch errors. That is why the sheet requires `npx expo install`.

**2. Why does the app ask for a permission before using the camera or the location?**

Camera and location are sensitive hardware/private data. Mobile operating systems enforce runtime permissions so the user must explicitly consent before an app can turn on the camera or read their coordinates. Expo libraries wrap the platform permission dialogs (`requestCameraPermissionsAsync`, `requestForegroundPermissionsAsync`), and the strings in `app.json`'s config plugins become the permission messages in built apps. The app must also handle denial gracefully instead of assuming access.

**3. Name two things this app can do that a website on the same phone could not do as easily.**

1. **Get precise device GPS coordinates** via `expo-location` with a native permission prompt (`Location.getCurrentPositionAsync()`); a regular website is limited to the browser's less reliable geolocation API and HTTPS/permission constraints.
2. **Open the native camera / system share sheet / launch other apps** via `ImagePicker.launchCameraAsync()`, `Share.share()`, and `Linking.openURL()` with deep links — native apps interact directly with OS apps and intents, whereas a website cannot invoke arbitrary apps or the camera without going through web `getUserMedia`/Web Share, which have more limited support and no direct access to other installed apps.

Saving structured data that survives app restarts offline in `AsyncStorage` (rather than needing a server or dealing with browser storage eviction) is another example.
