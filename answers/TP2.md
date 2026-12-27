# TP 2 — Answers

## Exercise 1

**Question 1. Hover over the red underline and copy the message. Why does TypeScript complain?**

```text
TS2741: Property 'claimed' is missing in type '{ id: string; title: string; place: string; }' but required in type 'Item'.
```

(reported on every object of `STARTER_ITEMS` in `src/app/index.tsx`, and on the `newItem` object built in `addItem`)

`Item` was given a new required field `claimed: boolean` in `src/types.ts`, while `src/app/index.tsx` still declares its own `STARTER_ITEMS: Item[]` with objects that only have `id`, `title`, and `place` (and creates `newItem` without `claimed`). TypeScript checks that every `Item` has all required properties. This file is replaced in Exercise 3 with a screen that reads `items` from `ItemsContext`, where the starter objects already include `claimed`.

## Exercise 3

**Question 2. What do the counter line and the footer show? Where does the word in the footer come from?**

With the context's 3 starter items (one of them claimed), the counter line shows:

```text
3 items reported · 2 still waiting for their owner
```

`items.length` is the total (3) and `items.filter((item) => !item.claimed).length` is the number of unclaimed items (2).

The footer shows `Running on web` in the browser (and would show `Running on android` on the emulator). The word comes from `Platform.OS` exported by `react-native`; it is the name of the platform the app is currently running on (`'ios'`, `'android'`, `'web'`, etc.).

## Exercise 4

**Question 3. The add screen never passes the new item back to the home screen. How does the home screen know about it?**

Both screens are inside `<ItemsProvider>` in `src/app/_layout.tsx`, so they share the same React context. `AddScreen` calls `useItems()` to get `addItem`, which prepends the new item to the `items` state inside `ItemsProvider` via `setItems((current) => [newItem, ...current])`. Changing that state re-renders the provider and all consumers, so `Index` (which also calls `useItems()`) immediately receives the updated `items` array and its counter and list update. `router.back()` only pops the `/add` screen off the stack — no data needs to be passed through navigation.

## Exercise 5

**Question 4. How does this screen know which item to show? Name the hook that reads the id.**

The card links to `/item/<id>` via `href={{ pathname: '/item/[id]', params: { id: item.id } }}`. The detail screen reads that dynamic segment with the **`useLocalSearchParams`** hook from `expo-router`:

```ts
const { id } = useLocalSearchParams<{ id: string }>();
```

It then finds the matching item in the shared context with `items.find((candidate) => candidate.id === id)`. If there is no match (e.g. the item was removed), it shows "This item does not exist (anymore)." and a link back to the list.

## Exercise 6

**Question 5. What changed on the card and in the counter line? The switch you see is Android's own control: what would a classmate see with the same code on an iPhone?**

After turning on the "Returned to its owner" switch and going back:

- The card for that item now shows the green `✓ Claimed` badge and is dimmed (`cardClaimed` sets `opacity: 0.6`).
- The total number of reported items stays the same, but `"still waiting for their owner"` decreases by 1, because `waiting` counts only `!item.claimed` items (e.g. `4 items reported · 3 still waiting` becomes `4 items reported · 2 still waiting`).

On an iPhone, the same `<Switch>` from `react-native` renders iOS's native UISwitch: a pill-shaped control that turns green when on, with iOS's own size, thumb, and animation — different in appearance from Android's Material switch, but with the same value and `onValueChange` behavior.

## Exercise 7

**Question 6. What does the browser show for `/item/999`? Does the confirmation dialog appear in the browser?**

It shows the "not found" branch: the heading `Item`, the text `This item does not exist (anymore).`, and a `Back to the list` link (pointing to `/`).

No confirmation dialog appears in the browser. `Alert.alert(...)` is a native API; on web it is a no-op, so pressing `Remove this item` in the browser does nothing (as listed in the common errors table). On the Android emulator the alert opens with **Cancel** and **Remove**, and confirming calls `removeItem(item.id)` followed by `router.back()`.

## Exercise 8: navigation map

```text
                       ItemsProvider (src/context/ItemsContext.tsx)
                       state: items | functions: addItem, toggleClaimed, removeItem
                                        ▲  ▲  ▲
                         useItems()     │  │  │     useItems()
        ┌───────────────────────────────┘  │  └───────────────────────────────┐
        │                                  │                                  │
  ┌─────┴───────────────────────────┐  ┌───┴─────────────────────┐  ┌──────────┴─────────────────────────┐
  │ Index (src/app/index.tsx)  "/"  │  │ AddScreen (add.tsx)     │  │ ItemScreen (item/[id].tsx)          │
  │ uses: items (via useItems)      │  │ "/add" modal            │  │ "/item/:id"                         │
  └───────┬──────────────┬──────────┘  │ uses: addItem           │  │ uses: items, toggleClaimed,         │
          │              │             └───────▲──────────┬──────┘  │       removeItem                    │
          │              │                     │          │         └───────▲──────────────┬─────────────┘
          │ "+ Report an │            save()   │          │ router.back()  │              │
          │  item"       └─────────────────────┘          └──────────────────┘              │
          │  <Link href="/add">                                    <Link href="/" />         │
          │                                                       (when item not found)     │
          │  tap a card <Link href={{pathname: '/item/[id]',                                 │
          │                         params: {id: item.id}}}>  ───────────────────────────────┘
          │                                                      (and router.back() after
          │                                                       removeItem in the alert)
          └─────────────────────────────────────────────────────────────────────────────────┘
                     back button / Link href="/" returns from the detail screen to Index
```

Summary of arrows and context usage:

- **Index → AddScreen**: tapping `+ Report an item` (`<Link href="/add" asChild>`). AddScreen uses `addItem` from `useItems()`; after `save()` it calls `router.back()` to return to Index.
- **Index → ItemScreen**: tapping a card (`<Link href={{ pathname: '/item/[id]', params: { id: item.id } }} asChild>`). ItemScreen uses `items`, `toggleClaimed`, and `removeItem` from `useItems()`; the back button or `router.back()` returns to Index.
- **ItemScreen → Index**: `<Link href="/">` on the "item does not exist" screen, or `router.back()` after confirming removal. Index re-renders automatically because the provider's `items` state changed.

## Bonus

A `TextInput` above the list stores the filter text in `useState('')`, and the `FlatList` receives `items.filter((item) => item.title.toLowerCase().includes(query.trim().toLowerCase()))`, so typing narrows the list to titles containing the typed text (case-insensitive), while `keyExtractor`, separators, and the empty message keep working.

## Final questions

**1. Why did the list have to move from index.tsx into a context?**

In TP 1 the `items` state lived inside `Index`, so no other screen could read or modify it. Context (`ItemsProvider` mounted in the root layout) puts the data *above* all screens: any screen can call `useItems()` to read `items` and call `addItem`, `toggleClaimed`, or `removeItem`, and every consumer re-renders when the shared state changes. Without it we would have to pass data through route params or a global store, which would be harder to keep in sync across screens.

**2. What do the square brackets in `item/[id].tsx` mean?**

In Expo Router, square brackets mark a **dynamic route segment**. `src/app/item/[id].tsx` matches `/item/anything` (e.g. `/item/1`, `/item/42`), and the matched value is available as the `id` parameter via `useLocalSearchParams<{ id: string }>()`. That lets one screen file display any item instead of creating a separate file per item.

**3. What does `router.back()` do to the stack?**

It pops the current screen off the navigation stack and returns to the previous screen (like pressing the back button). For example, after `addItem(...)` on `/add`, `router.back()` closes the modal and reveals Index with the updated list; after `removeItem(...)` on `/item/[id]`, it returns to Index. The popped screen's local state (such as the form fields) is discarded.
