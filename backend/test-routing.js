const axios = require('axios');

// Base URL for your MTA Easy Go backend
const BASE_URL = 'http://localhost:3000/api/v1';

// Test cases for routing accuracy
const testCases = [
  {
    name: "Upper West Side to Harlem (Original Problem)",
    from: "775 Riverside Drive",
    to: "68 Bradhurst Avenue",
    modes: ["subway", "walk"],
    userPrefs: {
      wheelchair: false,
      maxWalk: 800,
      preferFasterRoutes: true
    }
  },
  {
    name: "Times Square to Brooklyn Bridge",
    from: "Times Square",
    to: "Brooklyn Bridge",
    modes: ["subway", "walk"],
    userPrefs: {
      wheelchair: false,
      maxWalk: 600,
      avoidTransfers: false
    }
  },
  {
    name: "JFK Airport to Penn Station",
    from: "JFK Airport",
    to: "Penn Station NYC",
    modes: ["subway", "bus", "walk"],
    userPrefs: {
      wheelchair: true,
      maxWalk: 400,
      preferFasterRoutes: true
    }
  },
  {
    name: "Upper East Side to Williamsburg",
    from: "86th Street and Lexington Avenue",
    to: "Bedford Avenue Brooklyn",
    modes: ["subway", "walk"],
    userPrefs: {
      wheelchair: false,
      maxWalk: 800,
      avoidTransfers: false
    }
  }
];

// Function to test routing accuracy
async function testRoutingAccuracy() {
  console.log('🚀 Testing MTA Easy Go Routing Accuracy\n');
  
  // First, test server health
  try {
    const healthResponse = await axios.get(`${BASE_URL}/health`);
    console.log('✅ Backend server is healthy:', healthResponse.data);
  } catch (error) {
    console.log('❌ Backend server not responding:', error.message);
    console.log('💡 Make sure to run: npm run start:dev\n');
    return;
  }
  
  // Test each routing scenario
  for (const testCase of testCases) {
    console.log(`\n📍 Testing: ${testCase.name}`);
    console.log(`   From: ${testCase.from}`);
    console.log(`   To: ${testCase.to}`);
    console.log(`   Modes: ${testCase.modes.join(', ')}`);
    
    try {
      // Build query parameters
      const params = new URLSearchParams({
        from: testCase.from,
        to: testCase.to,
        modes: testCase.modes.join(','),
        wheelchair: testCase.userPrefs.wheelchair,
        maxWalk: testCase.userPrefs.maxWalk,
        preferFasterRoutes: testCase.userPrefs.preferFasterRoutes || false,
        avoidTransfers: testCase.userPrefs.avoidTransfers || false
      });
      
      // Make API request
      const response = await axios.get(`${BASE_URL}/trips?${params.toString()}`);
      const data = response.data;
      
      console.log(`   ✅ Success! Found ${data.routes?.length || 0} routes`);
      console.log(`   📊 Data source: ${data.dataSource || 'Unknown'}`);
      
      // Display route details
      if (data.routes && data.routes.length > 0) {
        data.routes.slice(0, 3).forEach((route, index) => {
          console.log(`   🚇 Route ${index + 1}: ${route.duration || route.adjustedDuration}min - ${route.status || 'Unknown'}`);
          if (route.legs) {
            const transitLegs = route.legs.filter(leg => leg.mode !== 'walk');
            const lines = transitLegs.map(leg => leg.line).filter(Boolean);
            if (lines.length > 0) {
              console.log(`      Lines: ${lines.join(' → ')}`);
            }
          }
        });
      }
      
      // Check for geographic accuracy
      if (testCase.name.includes("Upper West Side to Harlem")) {
        const hasCorrectLines = data.routes?.some(route => 
          route.legs?.some(leg => ['1', 'A', 'B', 'C', 'D'].includes(leg.line))
        );
        if (hasCorrectLines) {
          console.log(`   ✅ Geographic accuracy: CORRECT west side lines suggested`);
        } else {
          console.log(`   ⚠️  Geographic accuracy: Check if west side lines are suggested`);
        }
      }
      
    } catch (error) {
      console.log(`   ❌ Error: ${error.message}`);
      if (error.response?.data) {
        console.log(`   📝 Details: ${JSON.stringify(error.response.data, null, 2)}`);
      }
    }
    
    // Wait between requests
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  console.log('\n🎯 Routing accuracy testing complete!');
}

// Function to test place suggestions
async function testPlaceSuggestions() {
  console.log('\n🔍 Testing Place Suggestions\n');
  
  const queries = ['Times Square', 'Brooklyn Bridge', 'JFK', 'Riverside Drive'];
  
  for (const query of queries) {
    try {
      const response = await axios.get(`${BASE_URL}/trips/suggestions?q=${encodeURIComponent(query)}`);
      const suggestions = response.data;
      
      console.log(`Query: "${query}"`);
      console.log(`✅ Found ${suggestions.length} suggestions`);
      suggestions.slice(0, 3).forEach((suggestion, index) => {
        console.log(`   ${index + 1}. ${suggestion.label} (${suggestion.type || 'place'})`);
      });
      console.log('');
      
    } catch (error) {
      console.log(`❌ Error for "${query}": ${error.message}\n`);
    }
  }
}

// Main execution
async function main() {
  await testRoutingAccuracy();
  await testPlaceSuggestions();
}

// Run the tests
if (require.main === module) {
  main().catch(console.error);
}

module.exports = { testRoutingAccuracy, testPlaceSuggestions };
