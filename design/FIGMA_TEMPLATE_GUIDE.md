# MTA Easy Go - Figma Template Selection & Customization Guide

## 🎯 Perfect Template Recommendations

Based on research of Figma Community and our MTA Easy Go requirements, here are the top 3 templates perfectly suited for our NYC transit app:

---

## **🏆 TOP RECOMMENDATION: CityTrans - Bus Transportation App UI Kit**

**Figma Community Link:** `https://www.figma.com/community/file/1403960124614816925/citytrans-bus-transportation-app-ui-kit`

### Why This Template is Perfect:
✅ **Transit-Focused Design** - Built specifically for public transportation apps
✅ **Modern Material Design** - Clean cards, proper spacing, contemporary styling  
✅ **Multi-Modal Support** - Bus, subway, walking integration ready
✅ **Real-Time Elements** - Live tracking, delay alerts, status indicators
✅ **Comprehensive Screens** - Dashboard, trip planner, maps, alerts, settings
✅ **Accessibility Ready** - High contrast support, clear typography hierarchy

### Key Components Included:
- **Dashboard with live updates**
- **Route planning interface**
- **Map integration screens**
- **Alert and notification systems**
- **User profile and settings**
- **Trip history and favorites**

---

## **🥈 RUNNER-UP: Public Transport App UI**

**Figma Community Link:** `https://www.figma.com/community/file/1333383988927521976/public-transport-app-ui`

### Why This is Great:
✅ **Clean, Accessible Design** - Perfect for progressive disclosure
✅ **NYC-Style Color Scheme** - Easy to adapt to MTA branding
✅ **Comprehensive Navigation** - Tab bars, bottom sheets, modal dialogs
✅ **Real-Time Data Display** - Train times, delays, service status

---

## **🥉 ALTERNATIVE: Transportation Mobile Apps Design**

**Figma Community Link:** `https://www.figma.com/community/file/1288834969156963852/transportation-mobile-apps-design`

### Why This Works:
✅ **Multi-Modal Focus** - Subway, bus, bike, walk integration
✅ **Modern iOS/Android Patterns** - Native feel for both platforms
✅ **Quick-Action Oriented** - Perfect for daily commuter workflows

---

## 🛠️ Step-by-Step Customization Instructions

### **STEP 1: Get the Template (5 minutes)**

1. **Sign up for Figma** (free account): `https://figma.com`
2. **Go to CityTrans template**: Use the link above
3. **Click "Duplicate"** (top-right corner)
4. **Rename your file**: "MTA Easy Go - Wireframes"

### **STEP 2: Customize for MTA Easy Go (30 minutes)**

#### A. Update Color Palette
Replace template colors with MTA Easy Go brand colors:

```
Primary Blue: #0039A6 (MTA Blue)
Express Red: #EE352E (Express lines)
Local Green: #00933C (Local lines)  
Alert Orange: #FF6B35 (Delay alerts)
Background: #FAFAFA (Material background)
Surface: #FFFFFF (Card backgrounds)
```

**How to do it:**
- Select any colored element
- In right panel, click the color swatch
- Replace with MTA colors above
- Use "Select All with Same Fill" to update all instances

#### B. Update Typography
Change to MTA Easy Go typography:
```
Headers: Roboto Bold, 24sp
Body Text: Roboto Regular, 16sp
Captions: Roboto Medium, 14sp
Buttons: Roboto Medium, 16sp
```

#### C. Replace Content with NYC-Specific Data

**Dashboard Screen:**
- Change "Next Bus" to "Next Train: A Express - 3 min"
- Update alerts to "Q train delayed 15 min - Signal problems"
- Add NYC stations: "Union Sq → Atlantic Av"

**Route Options:**
- Replace generic routes with: "🚇 N/R Train", "🚇 Q Train", "🚇 4/5 + Walk"
- Add NYC-specific details: "Transfer at Brooklyn Bridge"
- Include express/local indicators

**Map Screen:**
- Replace generic map with NYC subway map style
- Add station names: "14th St-Union Sq", "Atlantic Av-Barclays"
- Include accessibility symbols (♿)

### **STEP 3: Add MTA Easy Go Specific Screens (45 minutes)**

#### Create These Additional Screens:

**1. Progressive Disclosure Dashboard**
- Copy existing dashboard
- Add expandable sections: "▼ Tap for Full Schedule"
- Include offline indicator: "📶 Using cached data"

**2. Smart Alerts Banner**
- Create full-screen alert management
- Color-code by severity: Red (major), Yellow (minor)
- Add filter tabs: [All] [Subway] [Bus] [LIRR]

**3. Accessibility Settings**
- High contrast toggle
- Large text option
- Voice guidance settings
- Screen reader optimization

**4. Multi-Modal Trip Planner**
- Tabbed interface: [🚇 Subway] [🚌 Bus] [🚶 Walk] [🔄 Multi]
- Step-by-step breakdown with timing
- Weekend service change alerts

### **STEP 4: Add Interactive Prototyping (15 minutes)**

**Connect Your Screens:**
1. Switch to "Prototype" mode (top-right)
2. Drag from buttons to destination screens
3. Set transition: "Smart Animate" for smooth flow
4. Add hover states for route options

**Key Interactions to Add:**
- Dashboard → Navigation (tap "Start Trip")
- Route selection → Confirmation feedback
- Back navigation between all screens
- Expandable sections (tap to reveal details)

---

## 🎨 Design System Documentation

### Component Library to Create:
```
├── Buttons
│   ├── Primary (MTA Blue)
│   ├── Secondary (Light gray)
│   └── Alert (Orange)
├── Cards
│   ├── Route Option Card
│   ├── Alert Card
│   └── Info Card
├── Navigation
│   ├── Bottom Tab Bar
│   ├── Top App Bar
│   └── Back Button
└── Status Indicators
    ├── On-time (Green dot)
    ├── Delayed (Red dot)
    └── Warning (Yellow dot)
```

---

## 📱 Screen Specifications

### Priority Screens to Complete:
1. **Progressive Dashboard** - Your next trip with smart recommendations
2. **Trip Planner** - Multi-modal route comparison
3. **Navigation Mode** - Turn-by-turn guidance
4. **Alerts Dashboard** - System-wide service updates
5. **Settings** - Accessibility and preferences

### Screen Dimensions:
- **iPhone 14**: 390 x 844 px
- **Android**: 360 x 800 px
- Use iPhone 14 as primary, ensure Android compatibility

---

## ⏱️ Time Estimate

**Total Time Investment: 1.5-2 hours**
- Template setup: 5 minutes
- Basic customization: 30 minutes  
- Content updates: 45 minutes
- Prototyping: 15 minutes
- Review and polish: 15 minutes

---

## 🚀 Next Steps After Wireframes

1. **Share for Feedback** - Get the Figma share link, gather user input
2. **Iterate Based on Feedback** - Refine user flows and interactions
3. **Create High-Fidelity Mockups** - Add real images, final styling
4. **Export Assets** - Icons, images for development
5. **Developer Handoff** - Specs and assets for coding

---

## 📞 Need Help?

If you get stuck during customization:
1. **Figma Help Center**: `https://help.figma.com`
2. **Community Templates**: Search "transit app" for more inspiration
3. **YouTube Tutorials**: "Figma wireframing for beginners"

**When you're ready to start:** Just go to the CityTrans template link above and click "Duplicate"!

The template will give you a professional foundation, and these customization steps will make it perfectly suited for MTA Easy Go. You'll have comprehensive wireframes ready for user testing and development in under 2 hours.
