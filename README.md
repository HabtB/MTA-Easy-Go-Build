# MTA Easy Go

A modern, user-friendly NYC transit app designed to address the pain points of the current MTA app.

## Project Goals

### Problems We're Solving
- **Clunky Navigation**: Uninspired user flow and overwhelming interface
- **Poor Offline Functionality**: Limited caching leads to frustration in tunnels
- **Information Overload**: Alerts and data presented without progressive disclosure
- **Accessibility Gaps**: Poor screen reader integration and limited accessibility features
- **Performance Issues**: Lag on older devices during peak hours

### Our Solution Approach
- **Material Design 3**: Clean, intuitive interface with progressive disclosure
- **Offline-First Design**: Robust caching for underground reliability
- **Accessibility-Focused**: WCAG compliance with voice guidance
- **Multi-Modal Integration**: Seamless subway → bus → walking transitions
- **Real-Time Accuracy**: Direct MTA data integration with clear alerts

## Key Features

### 1. Progressive Disclosure Dashboard
- **Essentials First**: Next train times and major alerts prominently displayed
- **Expandable Details**: Tap to reveal full schedules, elevator status, route maps
- **Offline Indicator**: Clear status when using cached data

### 2. Multi-Modal Trip Planner
- **Tabbed Interface**: Separate views for Subway, Bus, Walking, Combined
- **Step-by-Step Breakdown**: Clear instructions with express/local distinctions
- **Weekend Service Integration**: Prominent alerts for service changes

### 3. Smart Alerts System
- **Color-Coded Priority**: Red for major disruptions, yellow for minor delays
- **Progressive Information**: Summaries first, details on demand
- **Filtered Views**: All, Subway, Bus-specific alerts

## Development Phases

### Phase 1: Design & Wireframing
- [ ] Figma wireframes using Community UI Kit
- [ ] User journey mapping
- [ ] Technical stack selection

### Phase 2: MVP Development
- [ ] Core UI components
- [ ] MTA data integration (GTFS feeds)
- [ ] Basic offline functionality

### Phase 3: Enhancement
- [ ] Advanced accessibility features
- [ ] Performance optimization
- [ ] User testing and iteration

## Technical Stack (TBD)
- **Frontend**: React Native / Flutter / Native iOS/Android
- **Backend**: Node.js / Python FastAPI
- **Database**: PostgreSQL / MongoDB
- **APIs**: MTA GTFS, Real-time feeds
- **Caching**: Redis / Local storage strategies

## Design Resources
- **Figma Community Kits**: CityTrans, Public Transport App UI
- **Material Design 3**: Google's latest design system
- **Accessibility Guidelines**: WCAG 2.1 AA compliance

---

*This project aims to create a transit app that New Yorkers actually want to use.*
