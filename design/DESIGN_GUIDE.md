# MTA Easy Go - Design Guide

## Material Design 3 Implementation

### Core Principles
1. **Progressive Disclosure**: Show essentials first, details on demand
2. **Accessibility First**: WCAG 2.1 AA compliance with voice guidance
3. **Offline Resilience**: Clear indicators and cached data fallbacks
4. **NYC Transit Context**: Express/local distinctions, multi-modal flows

## Key Screens to Wireframe

### 1. Progressive Disclosure Dashboard
```
[MTA Easy Go Logo] [Search] [Settings]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🚇 Next Train: A Express - 3 min
⚠️  Service Alert: Weekend Changes
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
▼ Tap for Full Schedule & Map
📶 Using cached data (offline mode)
```

**Components Needed:**
- Top app bar with MTA branding
- Priority cards for next train/alerts
- Expandable sections for details
- Offline status indicator

### 2. Multi-Modal Trip Planner
```
From: [Current Location] 📍
To: [Enter destination] 
[Plan My Trip]

Tabs: [🚇 Subway] [🚌 Bus] [🚶 Walk] [🔄 Multi]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Step 1: 🚇 A Train (Express) - 12 min
Step 2: 🚌 M42 Bus - 8 min  
Step 3: 🚶 Walk - 3 min
▼ Tap for detailed directions
```

**Components Needed:**
- Input fields with location services
- Horizontal tab navigation
- Stepped journey breakdown
- Mode-specific icons and timing

### 3. Smart Alerts Banner
```
🔴 Major Alerts (2) | 🟡 Minor (1) [×]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔴 7 Line: Severe Delays
   ▼ Tap for alternatives & updates
🟡 Elevator Out: 42nd St Station
   ▼ Accessibility alternatives
Filter: [All] [Subway] [Bus] [LIRR]
```

**Components Needed:**
- Color-coded alert priorities
- Expandable alert details
- Filter tabs for alert types
- Alternative suggestions

## Figma Community Kits to Use

### Recommended Kits:
1. **CityTrans - Bus Transportation App UI Kit**
   - Modern transit-focused components
   - Multi-modal elements included
   - Customizable for NYC branding

2. **Public Transport App UI**
   - Clean, accessible design patterns
   - Map integration components
   - Alert and notification systems

3. **Transportation Mobile Apps Design**
   - Quick-travel focused layouts
   - Tab navigation for modes
   - Real-time status displays

## Color Palette (NYC MTA Inspired)
- **Primary Blue**: #0039A6 (MTA Blue)
- **Express Red**: #EE352E (Express service)
- **Local Green**: #00933C (Local service)
- **Alert Red**: #FF5722 (Critical alerts)
- **Warning Yellow**: #FF9800 (Minor alerts)
- **Success Green**: #4CAF50 (On-time status)
- **Background**: #FAFAFA (Material background)
- **Surface**: #FFFFFF (Card backgrounds)

## Typography
- **Headers**: Roboto Bold, 24sp
- **Body**: Roboto Regular, 16sp
- **Captions**: Roboto Medium, 14sp
- **Buttons**: Roboto Medium, 16sp

## Accessibility Requirements
- Minimum contrast ratio: 4.5:1
- Touch targets: Minimum 48dp
- Screen reader labels for all interactive elements
- Voice guidance for navigation steps
- High contrast theme option

## Next Steps for Figma Wireframing
1. Search "transit app UI kit" in Figma Community
2. Duplicate chosen kit to your workspace
3. Create 3 main frames: Dashboard, Planner, Alerts
4. Customize with MTA branding and NYC-specific elements
5. Add progressive disclosure interactions
6. Test accessibility with Figma plugins
