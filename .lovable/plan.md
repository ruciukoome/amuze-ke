
# Plan: Fix Page Loading Flash Issues

## Problem Summary
When registration pages load, users see a brief flash of:
1. Navigation items that should be hidden (based on CMS settings)
2. Default/fallback images before actual CMS content loads

This creates an unprofessional, jarring user experience.

## Root Causes

### Navigation Flash
- `navSettings` starts as empty object `{}`
- Visibility checks like `navSettings.home !== false` return `true` when value is `undefined`
- Hidden navigation items appear until settings load from database

### Image/Content Flash  
- Registration pages either show minimal loading UI or no loading state at all
- `DynamicMedia` component immediately shows fallback image when `mediaUrl` is undefined
- CMS content loads asynchronously after initial render

## Solution Architecture

```text
                      CURRENT STATE                              FIXED STATE
┌────────────────────────────────────────────┐     ┌────────────────────────────────────────────┐
│  Page Load                                 │     │  Page Load                                 │
│  ├── Navbar renders with all items visible │     │  ├── Navbar shows nothing (settingsLoaded  │
│  ├── Default images render immediately     │     │  │   = false)                              │
│  ├── CMS fetch starts                      │     │  ├── Skeleton placeholders for images      │
│  ├── Flash! Items hide once settings load  │     │  ├── CMS fetch completes                   │
│  └── Flash! Images swap to CMS content     │     │  └── Smooth transition to actual content   │
└────────────────────────────────────────────┘     └────────────────────────────────────────────┘
```

## Implementation Plan

### Task 1: Fix Navigation Settings Loading State
**File:** `src/components/Navbar.tsx`

**Changes:**
- Add a `settingsLoaded` state (boolean, initially `false`)
- Set `settingsLoaded = true` after `loadNavigationSettings()` completes
- Modify visibility checks to hide navigation items until settings are loaded:
  - Change `navSettings.home !== false` to `settingsLoaded && navSettings.home !== false`
- This ensures hidden items never flash - they remain hidden until we explicitly know they should be visible

### Task 2: Create Reusable Registration Page Skeleton
**New File:** `src/components/skeletons/RegistrationPageSkeleton.tsx`

**Features:**
- Mirrors the two-column layout of registration pages
- Left column: Skeleton for title, subtitle, image placeholder, content cards
- Right column: Skeleton for form card
- Uses existing `Skeleton` component from UI library
- Provides smooth loading experience matching the final layout

### Task 3: Update DynamicMedia Component
**File:** `src/components/content/DynamicMedia.tsx`

**Changes:**
- Add optional `isLoading` prop
- When `isLoading` is true, render a skeleton placeholder instead of fallback image
- This prevents default images from flashing during initial page load

### Task 4: Update Registration Page Components

**Files to update:**
- `src/components/forms/SchoolExperienceProgram.tsx`
- `src/components/forms/HomeschoolingProgram.tsx`
- `src/components/forms/KenyanExperiencesProgram.tsx`
- `src/components/forms/LittleForestProgram.tsx`
- `src/components/forms/TeamBuildingProgram.tsx`
- `src/components/forms/PartiesProgram.tsx`

**Changes:**
- Replace simple spinner/text loading states with `RegistrationPageSkeleton`
- For pages without loading states (Parties, Team Building), add CMS loading detection
- Pass `isLoading` prop to `DynamicMedia` components

### Task 5: Update Camp Page Components

**Files to update:**
- `src/pages/camps/EasterCamp.tsx`
- `src/pages/camps/SummerCamp.tsx`
- `src/pages/camps/EndYearCamp.tsx`
- `src/pages/camps/MidTermCamp.tsx`
- (and other camp pages)

**Changes:**
- Replace "Loading..." text with proper skeleton layout
- Use `RegistrationPageSkeleton` for consistent loading experience

## Technical Details

### Skeleton Component Structure
```
RegistrationPageSkeleton
├── Container (matches page layout)
│   ├── Left Column
│   │   ├── Skeleton for page title
│   │   ├── Skeleton for subtitle/description
│   │   ├── Skeleton for featured image (h-80)
│   │   └── Skeleton for content cards
│   └── Right Column
│       └── Skeleton for form card (sticky)
```

### Navigation Loading Logic
```
// Before
navSettings.home !== false  // Shows when undefined (flash)

// After  
settingsLoaded && navSettings.home !== false  // Hidden until loaded
```

### DynamicMedia Enhancement
```
// New signature
interface DynamicMediaProps {
  mediaType?: 'photo' | 'video';
  mediaUrl?: string;
  fallbackImage: string;
  thumbnailUrl?: string;
  altText?: string;
  className?: string;
  isLoading?: boolean;  // NEW PROP
}

// When isLoading=true, show skeleton instead of fallback
```

## Files to Create
1. `src/components/skeletons/RegistrationPageSkeleton.tsx`

## Files to Modify
1. `src/components/Navbar.tsx` - Add settingsLoaded state
2. `src/components/content/DynamicMedia.tsx` - Add isLoading prop with skeleton
3. `src/components/forms/SchoolExperienceProgram.tsx` - Use skeleton loading
4. `src/components/forms/HomeschoolingProgram.tsx` - Use skeleton loading
5. `src/components/forms/KenyanExperiencesProgram.tsx` - Use skeleton loading
6. `src/components/forms/LittleForestProgram.tsx` - Use skeleton loading
7. `src/components/forms/TeamBuildingProgram.tsx` - Add loading state
8. `src/components/forms/PartiesProgram.tsx` - Add loading state
9. `src/pages/camps/EasterCamp.tsx` - Use skeleton loading
10. `src/pages/camps/SummerCamp.tsx` - Use skeleton loading
11. `src/pages/camps/EndYearCamp.tsx` - Use skeleton loading
12. Other camp pages as needed

## Expected Outcome
- Navigation items that should be hidden will never flash during page load
- Registration pages will show structured skeleton loaders matching the final layout
- No flash of default/fallback images before CMS content loads
- Smooth, professional loading experience across all registration pages
