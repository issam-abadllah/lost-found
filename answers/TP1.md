# TP 1 — Answers

GitHub repository: https://github.com/issam-abadllah/lost-found

## Exercise 1

**Question 1. The `node_modules/` folder does not appear on GitHub. How will someone who clones your project get it back?**

`node_modules/` is listed in `.gitignore`, so it is never committed. After cloning the repository, the person runs `npm install` (or `npm ci`) inside the project folder. npm reads `package.json` (and `package-lock.json` for exact versions) and downloads all dependencies into a new `node_modules/` folder.

## Exercise 2

**Question 2. Which files remain in `src/app` after the reset? What is the role of each one?**

Two files remain:

- `src/app/index.tsx` — the screen for the `/` route; the first screen displayed when the app opens. It exports the `Index` component.
- `src/app/_layout.tsx` — the root layout for Expo Router. It exports `RootLayout`, which renders `<Stack />` and wraps/navigates between all routes in `src/app`.

## Exercise 3

**Question 3. Copy the error message shown for the first change. What rule about text does it tell you?**

Putting words directly inside `<View>` (outside `<Text>`) produces, on Android/emulator:

```text
Text strings must be rendered within a <Text> component.
```

On the web (react-native-web), the equivalent message is:

```text
Unexpected text node: Some words directly in a View. A text node cannot be a child of a <View>.
```

Rule: in React Native, a `<View>` is only a container (like a `div` for layout) and cannot directly contain raw text strings. Every piece of visible text must be wrapped in a `<Text>` component, which handles text styling and layout on native platforms.

Notes on the second change: replacing `<View>` with `<div>` fails on native because `<div>` is an HTML element, not a React Native component (there is no native `div` view); React Native only knows its own primitives such as `View`, `Text`, `TextInput`, `Pressable`, and `FlatList`. On the web it happens to work because react-native-web maps `View` to a `div`, but the code is not cross-platform.

## Exercise 5

**Question 4. What is `keyExtractor` used for? What happens if two items have the same id?**

`keyExtractor` tells `FlatList` how to get a unique, stable `key` for each item in `data` (here `item.id`). React uses those keys to identify rows when reconciling the list: to reuse, reorder, insert, or remove the right row when the data changes.

If two items have the same `id`, React receives duplicate keys. React logs a warning ("Encountered two children with the same key"), and reconciliation becomes ambiguous: rows may be reused incorrectly, so when an item is added, removed, or reordered the wrong card can keep its old state or the list may render/update incorrectly. Each item therefore needs a distinct, stable id (which is why `Date.now().toString()` is used for new items).

## Exercise 6

**Question 5. What does the counter show before and after adding the item? What happens to the two fields once the item is added, and which lines cause it?**

With the 4 starter items, the counter shows `4 items reported` before adding; after filling in both fields and pressing **Add item**, it shows `5 items reported` (the count is `{items.length} items reported` and `addItem` prepends one item with `setItems([newItem, ...items])`). If starting from the empty list, it goes from `0 items reported` to `1 items reported`.

Both fields are cleared (back to their placeholders), and the button becomes disabled again. This is caused by the last two lines of `addItem`:

```ts
setTitle('');
setPlace('');
```

`canAdd = title.trim() !== '' && place.trim() !== ''` then becomes `false`, so `disabled={!canAdd}` disables the button and `styles.buttonDisabled` dims it.

**Question 6. Why do we write `setItems([newItem, ...items])` instead of `items.push(newItem)`?**

React state must be updated immutably. `items.push(newItem)` modifies the existing array in place, so `items` keeps the same reference; React compares the old and new state by reference, sees no change, and does not re-render the screen. Creating a new array with `[newItem, ...items]` gives React a new reference, so it knows the state changed and re-renders the list and the counter. It also avoids mutating state directly, which can cause subtle bugs with memoization and concurrent rendering.

## Exercise 7

**Question 7. What does the screen show now? Why is it useful for an app to show something when a list is empty? Put `STARTER_ITEMS` back afterwards.**

With `useState<Item[]>([])`, the counter shows `0 items reported` and the list area shows `Nothing reported yet.` (the `ListEmptyComponent` of `FlatList`), instead of a blank area.

An empty state is useful UX: it confirms to the user that the screen loaded correctly and that there is simply no data yet, rather than looking broken or stuck. It can also guide the user toward the next action (here, filling in the form to report a found item). `STARTER_ITEMS` was restored afterwards.

## Exercise 9

**Question 8. Note one visual difference between the emulator and the browser.**

In the browser (web dev mode), Expo Router displays a small `index` route heading at the top of the page that is not shown on the Android emulator. Other visible differences: the browser renders with desktop system fonts (`system-ui` / `Segoe UI`) and stretches the form and cards across the wide desktop viewport, whereas the emulator uses Android's Roboto font and a narrow phone-width layout; the browser also shows mouse hover/focus outlines and a desktop scrollbar.

## Final questions

**1. What is the difference between a prop and state?**

- **Props** are inputs passed from a parent component to a child component (`<ItemCard title={item.title} place={item.place} />`). They are read-only inside the child and are used to configure/reuse the same component with different data.
- **State** is data owned and managed inside a component with `useState` (`items`, `title`, `place` in `Index`). It can change over time via its setter function, and every change triggers a re-render of that component. Props flow down; state is local and mutable through its setter.

**2. Why must every piece of text be inside `<Text>`?**

React Native does not render HTML/DOM text nodes. `<View>` and other components are native views that only lay out children; native text needs the dedicated `Text` component (mapped to native text rendering on Android/iOS, and styled text on web) to draw strings with font, size, weight, color, and wrapping. A raw string inside `<View>` therefore throws `Text strings must be rendered within a <Text> component.` on native.

**3. What does `FlatList` do better than writing the cards one by one?**

`FlatList` renders an arbitrary/dynamic array of data with `renderItem` instead of hard-coding a fixed number of `<ItemCard>` elements. It virtualizes long lists by only mounting the items visible on screen (plus a small buffer), which keeps memory use and rendering time low even for hundreds or thousands of items. It also provides built-in helpers such as `keyExtractor` for stable keys, `ItemSeparatorComponent` for spacing, `ListEmptyComponent` for the empty state, and scrolling/pull-to-refresh support.

## Bonus

Long-pressing a card removes it: `ItemCard` is wrapped in a `Pressable` with `onLongPress` that calls `setItems((current) => current.filter((item) => item.id !== id))`, creating a new array without the pressed item.
